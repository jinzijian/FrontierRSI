"""One recurrent unit, full-vocabulary normalized head and a real SGD step, in FP64."""
import math
import random

VOCAB = 151936
ACTIVE = (64, 65, 370, 220, 15946, 16744, 264, 198)  # a, b, ab, space, 中, 文, ' a', newline
INDEX = {token: i for i, token in enumerate(ACTIVE)}
E = 11
R = E
W = E + 1
B = W + len(ACTIVE)
LR = 0.025
TAIL = -32.0


def weights(version="learner"):
    rng = random.Random(935 if version == "learner" else 1169)
    return ([rng.uniform(-0.5, 0.5) for _ in range(E)] + [0.69]
            + [rng.uniform(-0.8, 0.8) for _ in ACTIVE]
            + [rng.uniform(-0.3, 0.3) for _ in ACTIVE])


def advance(h, token, p):
    return math.tanh(h * p[R] + p[token % E])


def distribution(h, p):
    masses = [math.exp(h * p[W+i] + p[B+i]) for i in range(len(ACTIVE))]
    z = sum(masses) + (VOCAB - len(ACTIVE)) * math.exp(TAIL)
    return [x / z for x in masses], math.exp(TAIL) / z


def sample(prompt, n, p, rng):
    h = 0.0
    for token in prompt:
        h = advance(h, token, p)
    ids, logs = [], []
    for _ in range(n):
        probs, tail = distribution(h, p)
        u = rng.random()
        for i, prob in enumerate(probs):
            u -= prob
            if u < 0:
                token = ACTIVE[i]
                break
        else:
            token = rng.randrange(VOCAB)
            while token in INDEX:
                token = rng.randrange(VOCAB)
            prob = tail
        ids.append(token)
        logs.append(math.log(prob))
        h = advance(h, token, p)
    return ids, logs


def train(batches, p):
    n = sum(sum(r["loss_mask"]) for batch in batches for r in batch)
    if not n:
        raise ValueError("no effective action in plan")
    grad = [0.0 for _ in p]
    loss, scores = 0.0, {}
    for batch in batches:
        # Batched time-major forward with no cross-row state or padded loss.
        states = [[0.0] for _ in batch]
        adjoints = [[0.0] * (len(row["input_ids"]) + 1) for row in batch]
        indices = [0] * len(batch)
        for pos in range(max(len(row["input_ids"]) for row in batch)):
            for lane, row in enumerate(batch):
                if pos >= len(row["input_ids"]):
                    continue
                token = row["input_ids"][pos]
                h = states[lane][-1]
                if row["loss_mask"][pos]:
                    j = indices[lane]
                    probs, tail = distribution(h, p)
                    idx = INDEX.get(token)
                    logp = math.log(tail if idx is None else probs[idx])
                    scores[row["id"], j] = logp
                    ratio = math.exp(logp - row["old_logprobs"][j])
                    adv = row["advantage"]
                    clipped = min(1.2, max(0.8, ratio))
                    loss -= min(adv * ratio, adv * clipped) / n
                    if adv * ratio <= adv * clipped:
                        g = -adv * ratio / n
                        for k, pk in enumerate(probs):
                            dz = g * ((k == idx) - pk)
                            grad[B+k] += dz
                            grad[W+k] += dz * h
                            adjoints[lane][pos] += dz * p[W+k]
                    indices[lane] += 1
                states[lane].append(advance(h, token, p))
        for row, history, adj in zip(batch, states, adjoints):
            for pos in reversed(range(len(row["input_ids"]))):
                d = adj[pos+1] * (1 - history[pos+1] ** 2)
                grad[R] += d * history[pos]
                grad[row["input_ids"][pos] % E] += d
                adj[pos] += d * p[R]
    return scores, loss, grad, [x - LR * dx for x, dx in zip(p, grad)]
