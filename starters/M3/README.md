# M3 · 训练和增量采样的概率

修改 `solution.py`。每个 `[请求 ID, 步号, 目标 token ID, logprob]` 必须来自指定上下文，使用完整词表归一化。温度为 1，每步在加入指定 token 以前读取其概率。保持样本和权重固定，减少每个动作上的绝对误差和同权重概率比对 1 的偏差。

`python3 worker.py < example.json` 可离线运行。加 `-m cProfile -s cumulative` 可查看单个算子的 CPU 开销。公开 CPU 模型是 BF16 权重的单头因果注意力，训练按因果掩码评分，解码逐步维护 KV；A/B 表示两种求和次序。两者与 GPU 模型运行分别记分。

CUDA starter 在 `cuda_options()` 开放 learner attention (`sdpa`/`eager`)、learner microbatch (1–8) 和 sampler eager/graph 模式。固定 Qwen2.5-0.5B 离线 checkpoint 由运行方供应。以 `git diff HEAD -- solution.py > ../M3.patch` 提交。
