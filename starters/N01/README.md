# N01 · 多轮 rollout 动作对齐

从多轮工具会话构建训练 microbatch。每轮会话有独立的 sample/turn ID、实际输入的 prompt IDs、采样动作、当时记录的 logprob 和 advantage。下一次工具返回后，服务端用 Qwen 的聊天模板重新编码可见历史。请在 solution.py 实现 assemble(fixture)，让批量训练对每一个真实动作及其当时可见的前缀求导。

## 输入和输出

fixture.json 是 CPU 微型模型可重跑的公开输入。qwen-example.json 另附同一 tokenizer 下由真实 Qwen2.5-0.5B 增量采样的工具会话，含实际输入 ID、原始动作和该 checkpoint 的 logprob。每轮 message 是采样前实际编码的消息，decoded 与 retokenized_ids 供调试。采样器按冻结的旧策略产生 action_ids 与 old_logprobs。各轮的采样策略可能与 learner 有版本差。

返回一个 microbatch 列表。每个 microbatch 包含若干行，每行提供 id、input_ids、与输入等长的二值 loss_mask、按有效位置排列的 old_logprobs 和本轮 advantage。行可重排，ID 唯一。允许右填充。台架执行因果前向，位置 i 的动作由前 i 个 token 预测。prompt、工具和填充位置的 mask 应为零。裁判按全部有效动作数归一化 PPO clip loss（ε=0.2），执行一次 SGD 更新，并以逐动作原始记录、loss、所有梯度与更新结果核验输出。

## 本地运行与提交

Python 3.9 或更高版本即可离线运行 CPU 负载。开发时可多次运行。

```sh
python3 develop.py
python3 -m cProfile -s cumtime develop.py
git diff -- solution.py > ../N01.patch
```

可改文件为 solution.py。公开样例有三段各两轮的工具会话。CPU 模型有一个循环单元，在 Qwen 的 151936 个词表位置上归一化概率，使用 FP64 和确定性初始化。八个高频词元有独立可训练输出权重，其余位置共享一个固定的低 logit。完整一轮的 prompt 经逐 token 循环运算进入隐藏状态。质量核验对 CPU logprob 和 loss 使用绝对误差 1e-10，对梯度使用 3e-7，对参数更新使用 1e-8。CPU 时间包含提交的组装进程和训练步，用于开发诊断。GPU 预实验按相同数据接口使用冻结的 Qwen2.5-0.5B。正式性能阈值由独立校准决定。
