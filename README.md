# FrontierRSI

**Website / 官网** · <https://jinzijian.github.io/FrontierRSI/> · [English](https://jinzijian.github.io/FrontierRSI/index.html) · [简体中文](https://jinzijian.github.io/FrontierRSI/index.zh.html)

Recursive self-improvement (RSI) begins when agents build more capable successors and those successors accelerate the research that produces the next generation. To close that loop, agents must first be able to do the engineering work of a frontier AI lab on their own.

FrontierRSI v1.0 draws 34 engineering challenges from public technical reports that frontier labs published in the six months leading up to this release. We use reproducible results to measure how well agents handle core engineering tasks in large-model training and inference. We update the benchmark every six months to reflect the latest challenges those labs face.

<details>
<summary>中文简介</summary>

递归自我改进（RSI）始于一个闭环：智能体构建更强的下一代，再由下一代加速研发本身。要走向这一闭环，智能体必须先能独立完成前沿 AI 实验室的一线工程。

FrontierRSI v1.0 取材于前沿实验室近六个月的公开技术报告，提炼出 34 道真实研发难题，以可复验的工程结果为标尺，衡量智能体在大模型训练与推理的核心工程任务上的真实能力。基准此后每六个月更新一次，持续同步一线研发的最新挑战。

</details>

## Task catalog

[Browse the task catalog](https://jinzijian.github.io/FrontierRSI/#catalog) · [Read the public task data](docs/catalog.json) · [Releases](https://github.com/jinzijian/FrontierRSI/releases) · [Contribute](CONTRIBUTING.md) · [Sources and review](https://jinzijian.github.io/FrontierRSI/sources.html)

**Catalog 1.0 was published on December 6, 2026.** Its 34 engineering tasks cover pretraining, reinforcement learning, and model serving, drawing on 14 primary publications and six supporting sources.

The pretraining proposal N10 asks how to distribute Muon optimizer updates when splitting work by element count leaves workers with uneven computation because the matrices have different shapes. The Qwen3.8-Next report describes the imbalance in §3.1. Microsoft’s *Frontier Pre-training at Microsoft AI* describes how it reassembles full matrices for the update. N10 is open for implementation. [N10 specification and sources](https://jinzijian.github.io/FrontierRSI/#case-N10) · [Claim N10](https://github.com/jinzijian/FrontierRSI/issues/30)

Three public CPU starters cover rollout training data, training and decoding probabilities, and KV paging. Each runs offline with Python 3.9 or later and the standard library.

| Task | Run locally | Hardware needed for calibration |
| --- | --- | --- |
| [N01 · Rollout action alignment](starters/N01) | Inspect two tokenizations of the same tool-use response, then run a training step on a tiny causal model. | One CUDA GPU for a full training step with Qwen2.5-0.5B. |
| [M3 · Training and decoding probabilities](starters/M3) | Score fixed target tokens using causal training and incremental decoding in a small numerical model. | An A100 and an H100 visible to the same runner for comparisons in both directions. |
| [X2 · Paging the KV cache](starters/X2) | Replay page requests and inspect which transfers the cache planner issues. | A Linux CUDA host with local NVMe storage and verifiable physical reads. |

CPU development checks have run for all three tasks. Formal GPU calibration and release thresholds are pending.

## Run a starter

From the root of a clone, run the N01 example.

```sh
cd starters/N01
python3 develop.py
```

The output shows the action count, loss, elapsed time, and sampled and retokenized IDs for each turn. Each starter README describes its editable file, profiler command, and patch format.

## Claim a task

Open a task card in the catalog and follow its claim link. Comment on that task's issue with the part you want to own and the evidence you expect to deliver. A maintainer confirms the scope in the thread so contributors can coordinate. [Catalog](https://jinzijian.github.io/FrontierRSI/#catalog) · [Task claims](https://github.com/jinzijian/FrontierRSI/issues?q=is%3Aissue+label%3Atask-claim) · [Contribution guide](CONTRIBUTING.md)

## Catalog updates

Contributors can propose new tasks in pretraining, reinforcement learning, model serving, or other areas of frontier-lab engineering. Include a report passage, a workload that reproduces the problem, and a way to check a proposed solution. [Propose a task](CONTRIBUTING.md#propose-a-task) Maintainers review new reports, contributed implementations and run evidence every six months, on June 6 and December 6. The next review is **June 6, 2027**. Each release identifies the source window, changes to stable task IDs, and results verified on the declared hardware. [Release process](CONTRIBUTING.md#semiannual-release-review) · [Versioned releases](https://github.com/jinzijian/FrontierRSI/releases)

## Preview the website locally

From the repository root, run the following command and open [the local preview](http://localhost:8000).

```sh
python3 -m http.server --bind 127.0.0.1 --directory docs 8000
```

The hosted site uses GitHub Pages with the `main` branch and the `/docs` folder.
