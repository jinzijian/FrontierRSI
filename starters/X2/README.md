# X2 · 有限缓存中的 KV 页

修改 `solution.py` 中的 Planner。解码的当前层可以利用计算期间已经公开的页号搬运数据。每个事件携带会话、token、层、页号与类型。在 consume 的操作全部生效后，该事件列出的所有页须位于 hbm。每个槽位容纳一个完整页。

每次返回的指令按顺序派发，以 JSON 数组表示。

| 操作 | 行为 |
|---|---|
| `["read", tier, page]` | 为已公开的页预约目标槽并发起文件读取。 |
| `["copy", src, dst, page]` | 保留源副本，在目标层预约一个槽并复制。 |
| `["drop", tier, page]` | 等待在途操作后释放该层槽位。 |
| `["zero", tier, page]` | 用零初始化槽位。消费时仍逐字节核对。 |

层名为 `hbm` 和 `dram`。重复预约、超额、猜测未公开的页、消费时缺页都会失败。CPU 开发档中两个逻辑池均位于主存；数据来自普通文件，页缓存可能命中。

运行 `python3 dev.py` 或 `python3 -m cProfile -s cumulative dev.py`，通过 `git diff HEAD -- solution.py > ../X2.patch` 提交。完整轨迹由裁判逐事件供应。
