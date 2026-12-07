# Report2RSI

从前沿大语言模型技术报告中提炼的可复验 RSI 任务

**官网** · [https://jinzijian.github.io/Report2RSI/](https://jinzijian.github.io/Report2RSI/index.zh.html) · [English](README.md)

递归自我改进（RSI）始于一个闭环：智能体构建更强的下一代，再由下一代加速研发本身。要走向这一闭环，智能体必须先能独立完成前沿 AI 实验室的一线工程。

Report2RSI v1.0 取材于前沿实验室近六个月的公开技术报告，提炼出 34 道真实研发难题，以可复验的工程结果为标尺，衡量智能体在大模型训练与推理的核心工程任务上的真实能力。基准此后每六个月更新一次，持续同步一线研发的最新挑战。

## 题库

[浏览题库](https://jinzijian.github.io/Report2RSI/index.zh.html#catalog) · [读取公开题卡数据](docs/catalog.zh.json) · [版本发布](https://github.com/jinzijian/Report2RSI/releases) · [参与贡献](CONTRIBUTING.md) · [题源与审核](https://jinzijian.github.io/Report2RSI/sources.zh.html)

**题库 1.0 于 2026 年 12 月 6 日发布。** 34 道工程题涵盖预训练、强化学习和模型推理服务，取材于 14 份主要出版物和 6 份辅助材料。

预训练题 N10 关注如何在多个进程间分配 Muon 优化器的更新工作。矩阵形状各异，即使按元素数均分，每个进程的计算量也可能不同。Qwen3.8-Next 报告第 3.1 节记录了这种负载不均。微软的《Frontier Pre-training at Microsoft AI》介绍了如何重组完整矩阵以完成更新。N10 正在招募实现者。[N10 题面与来源](https://jinzijian.github.io/Report2RSI/index.zh.html#case-N10) · [认领 N10](https://github.com/jinzijian/Report2RSI/issues/30)

三个公开的 CPU 起始项目分别覆盖采样轨迹的训练数据、训练与解码的动作概率，以及 KV 缓存分页。只需 Python 3.9 或更高版本及其标准库，即可离线运行。

| 题目 | 本地可运行的内容 | 校准所需硬件 |
| --- | --- | --- |
| [N01 · 对齐采样动作与训练数据](starters/N01) | 检查同一段工具交互回复的两种分词结果，再用微型因果模型完成一个训练步。 | 一张 CUDA GPU，用 Qwen2.5-0.5B 完成一个完整训练步。 |
| [M3 · 训练与解码的动作概率](starters/M3) | 在小型数值模型上，分别用因果训练前向和增量解码给固定的目标词元评分。 | 同一运行环境可访问一张 A100 和一张 H100，以便双向比较。 |
| [X2 · KV 缓存分页](starters/X2) | 回放页请求，检查缓存调度器实际发起的传输。 | 一台支持 CUDA 的 Linux 主机，配备本地 NVMe 存储，并能核验设备的物理读取量。 |

三题都已运行 CPU 开发检查。正式 GPU 校准和发布门槛仍待完成。

## 运行起始项目

从克隆仓库的根目录运行 N01 示例。

```sh
cd starters/N01
python3 develop.py
```

输出包括动作数、损失、耗时，以及每轮的原始采样 ID 和重新分词后的 ID。各起始项目的 README 列出了可修改的文件、性能分析命令和补丁格式。

## 认领任务

在题库中打开题卡，点击认领链接。在该题的 GitHub issue 中留言，说明你想负责哪部分工作，以及计划提交什么验证材料。维护者会在同一讨论串确认范围，方便贡献者分工。[浏览题库](https://jinzijian.github.io/Report2RSI/index.zh.html#catalog) · [任务认领列表](https://github.com/jinzijian/Report2RSI/issues?q=is%3Aissue+label%3Atask-claim) · [贡献指南](CONTRIBUTING.md)

## 题库更新

欢迎提议预训练、强化学习、模型推理服务及其他前沿实验室工程领域的新题。请附上报告中的相关段落、能复现问题的工作负载，以及检验解法的方法。[提议新题](CONTRIBUTING.md#propose-a-task)

维护者每半年审核一次新报告、社区提交的实现和运行记录，审核日为 6 月 6 日和 12 月 6 日。下次审核在 **2027 年 6 月 6 日**。每个版本都会列出题源时间窗口、稳定题号的变更，以及已在指定硬件上复验的结果。[发布流程](CONTRIBUTING.md#semiannual-release-review) · [历史版本](https://github.com/jinzijian/Report2RSI/releases)

## 在本地预览网站

从仓库根目录运行以下命令，再打开[本地预览](http://localhost:8000)。

```sh
python3 -m http.server --bind 127.0.0.1 --directory docs 8000
```

网站通过 GitHub Pages 发布，内容来自 `main` 分支下的 `/docs` 目录。
