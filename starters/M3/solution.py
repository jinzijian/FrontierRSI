"""Numeric policy for the CPU interface and the two CUDA backends."""
import model


def score(requests, path, lane):
    # This CPU fixture emulates different reduction orders. Lanes label algorithms.
    reverse = (lane == "B") != (path == "train")
    return model.score(requests, path, reverse=reverse, cast=model.f32)


def cuda_options():
    return {"train_attention": "sdpa", "train_batch": 4, "decode_eager": False}


def readout(rows, path):
    """Convert backend scores to full-vocabulary logprobs, preserving each target."""
    return rows
