# X2 · Read KV pages in time for decoding

Implement a cache planner for a decoder with limited GPU and host memory. Layer computation gives the planner time to transfer pages whose IDs have already been revealed. The judge controls the selector, page contents, and consumption events.

## Run the public example

From the repository root, run the following commands with Python 3.9 or later. The public replay uses the standard library.

```sh
cd starters/X2
python3 dev.py
python3 -m cProfile -s cumulative dev.py
```

The example prints the planner's commands for a sequence of reveal and consume events. Each event identifies a session, token, layer, and list of page IDs.

## Implement and submit

Edit `Planner` in `solution.py`. Return a JSON array of commands for each event. The judge executes them in order. The tiers are `hbm` and `dram`, and one slot holds one entire page.

| Command | Effect |
| --- | --- |
| `["read", tier, page]` | Reserve a destination slot and start reading a revealed page from the file. |
| `["copy", src, dst, page]` | Reserve a destination slot and make a copy while retaining the source. |
| `["drop", tier, page]` | Wait for outstanding operations on the slot and release it. |
| `["zero", tier, page]` | Fill a slot with zeros. The judge checks the resulting bytes at consumption. |

At each consume event, every requested page must be present in HBM when the commands finish. The judge checks slot capacity, page identity and content, and attention output. Timing continues through the final outstanding transfer.

CPU development uses two logical memory pools and file reads that can hit the operating system cache. The target profile requires a Linux CUDA host, the Qwen2.5-0.5B model, FlashInfer, and a dedicated scratch directory on local NVMe. Hardware evidence includes verified direct reads, peak memory, miss wait, and cold and warm completion times.

After editing, run this command from `starters/X2`.

```sh
git diff --relative HEAD -- solution.py > ../../X2.patch
```

[Task card and report source](https://jinzijian.github.io/FrontierLabBench/#case-X2) · [Contribution guide](../../CONTRIBUTING.md)
