# FrontierLabBench

从前沿 LLM 技术报告提取可复测的 RL 基础设施问题，用固定负载评估 coding agent 提交的代码补丁。2026-12-06 快照含 34 道选题、14 份主要材料和 6 份辅助材料。

[浏览题库](https://jinzijian.github.io/FrontierLabBench/) · [贡献指南](CONTRIBUTING.md) · [公开题卡 JSON](docs/catalog.json)

| 首批任务 | 可复现的开发工作 | 待贡献的真机校准 |
| --- | --- | --- |
| [N01](starters/N01) | 多轮重新分词，核对真实动作、loss 和梯度 | 单张 CUDA GPU，约 0.5B 模型 |
| [M3](starters/M3) | 训练与增量采样的逐 token logprob | 一张 A100 加一张 H100，双方向比较 |
| [X2](starters/X2) | 逐事件提供 KV 页，验证内容、容量和 attention 输出 | 一张 GPU 加 Linux 本地 NVMe，计量实际读取 |

当前公开结果为开发验证；正式 GPU 档位仍待校准。维护者可从官网选取题号，通过 GitHub Issues 提供验证器、Docker 环境或云硬件。

## 本地预览

在仓库根目录执行 `python3 -m http.server --directory docs 8000`，打开 `http://localhost:8000`。每个 starter 自带运行说明。GitHub Pages 从 `main` 分支的 `/docs` 发布，提交到该分支后由 GitHub 更新。
