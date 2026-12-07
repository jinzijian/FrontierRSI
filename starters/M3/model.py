"""Deterministic one-head causal language model, with BF16 weights stored as JSON."""
import json
import math
from pathlib import Path
import struct

WEIGHTS = json.loads(Path(__file__).with_name("weights.json").read_text())


def f32(x):
    return struct.unpack("f", struct.pack("f", x))[0]


def attend(history, target, reverse, cast):
    q = history[-1][0]
    pairs = [(cast(math.exp(cast(q * k))), v) for _, k, v in history]
    if reverse:
        pairs.reverse()
    norm = 0.0
    hidden = 0.0
    for w, value in pairs:
        norm = cast(norm + w)
        hidden = cast(hidden + cast(w * value))
    hidden = cast(hidden / norm + q)
    logits = [cast(hidden * w + b) for w, b in WEIGHTS["head"]]
    largest = max(logits)
    total = 0.0
    for logit in (reversed(logits) if reverse else logits):
        total = cast(total + cast(math.exp(logit - largest)))
    return cast(logits[target] - largest - math.log(total))


def score(requests, path, reverse=False, cast=f32):
    result = []
    for request in requests:
        prefix, actions = request["prefix"], request["actions"]
        if path == "decode":
            # Populate KV once, then append the externally selected action only after scoring.
            state = [WEIGHTS["embed"][t] for t in prefix]
            for step, token in enumerate(actions):
                result.append([request["id"], step, token, attend(state, token, reverse, cast)])
                state.append(WEIGHTS["embed"][token])
        elif path == "train":
            full = [WEIGHTS["embed"][t] for t in prefix + actions]
            for step, token in enumerate(actions):
                visible = full[:len(prefix) + step]
                result.append([request["id"], step, token, attend(visible, token, reverse, cast)])
        else:
            raise ValueError(f"unknown path {path}")
    return result
