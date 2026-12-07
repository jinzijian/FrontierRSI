"""Run one public training step. Profile with python3 -m cProfile -s cumtime develop.py."""
import json
import time
from pathlib import Path

from solution import assemble
from tiny_lm import train, weights

if __name__ == "__main__":
    fixture = json.loads((Path(__file__).parent / "fixture.json").read_text())
    start = time.perf_counter()
    scores, loss, grad, update = train(assemble(fixture), weights())
    print(f"scored {len(scores)} actions, loss {loss:.9g}, wall {time.perf_counter()-start:.6f}s")
    print("sample | sampled IDs | canonical encoding")
    for turn in fixture["turns"]:
        print(turn["id"], turn["action_ids"], turn["retokenized_ids"], sep=" | ")
