# FrontierLabBench

FrontierLabBench tests whether a coding agent can fix a real RL infrastructure problem under a fixed workload and resource budget. Each task starts from a section, figure, or experiment in a technical report. The agent submits a patch, and an independent judge checks what work completed, whether its outputs are correct, and how much time and memory it used.

[Browse the task catalog](https://jinzijian.github.io/FrontierLabBench/) · [Read the public task data](docs/catalog.json) · [Contribute](CONTRIBUTING.md)

The December 6, 2026 snapshot covers 34 tasks from 14 primary sources and six supporting sources. Three tasks have public starters that run offline with Python 3.9 or later and the standard library.

| Task | What you can run locally | Hardware needed for calibration |
| --- | --- | --- |
| [N01 · Rollout action alignment](starters/N01) | Inspect a tool conversation with two valid tokenizations of the same text, then run a training step on a tiny causal model. | One CUDA GPU for a full training step with Qwen2.5-0.5B. |
| [M3 · Training and decoding probabilities](starters/M3) | Score the same target tokens via causal training and incremental decoding in a small numerical model. | One A100 and one H100 visible to the same runner for comparisons in both directions. |
| [X2 · Paging the KV cache](starters/X2) | Replay page-reveal and consumption events and inspect the transfers requested by the cache planner. | A Linux CUDA host with local NVMe storage and a way to verify direct reads. |

CPU development checks have run for all three tasks. Formal GPU calibration and release thresholds are pending.

## Run a starter

From the root of a clone, run the N01 example.

```sh
cd starters/N01
python3 develop.py
```

The output shows the action count, loss, elapsed time, and sampled and retokenized IDs for each turn. Each starter README describes its editable file, profiler command, and patch format.

## Preview the website locally

From the repository root, run the following command and open [the local preview](http://localhost:8000).

```sh
python3 -m http.server --bind 127.0.0.1 --directory docs 8000
```

The hosted site uses GitHub Pages with the `main` branch and the `/docs` folder.
