# N01 · Preserve sampled actions across tool turns

A rollout service samples token IDs, decodes them into a message, then renders the conversation again for the next turn. Two valid token sequences can decode to the same text. Build training rows that score each sampled action under the exact prefix the policy saw at that turn.

## Run the public example

From the repository root, run the following commands. The CPU starter uses Python 3.9 or later, its standard library, and the bundled Qwen tokenizer files.

```sh
cd starters/N01
python3 develop.py
python3 -m cProfile -s cumulative develop.py
```

`fixture.json` contains three two-turn tool conversations sampled from a deterministic tiny causal model. `qwen-example.json` contains a separate two-turn trace sampled from Qwen2.5-0.5B. Its first turn contains eight sampled actions whose decoded text re-encodes to five tokens.

## Implement and submit

Edit `assemble(fixture)` in `solution.py`. Each input turn has a unique sample/turn ID, the actual `prompt_ids`, sampled `action_ids`, the sampler's `old_logprobs`, and an `advantage`. The learner can have a different policy version. The `message`, `decoded`, and `retokenized_ids` fields help explain discrepancies.

Return a list of microbatches containing rows with `id`, `input_ids`, `loss_mask`, `old_logprobs`, and `advantage`. Keep the mask the same length as the input, with ones at the original action positions and zeros for prompts, tool tokens, and padding. Return the old log probabilities in scored-token order. Rows can be reordered and right-padded.

The judge normalizes the clipped PPO loss over all valid actions, uses a clip range of 0.2, and checks one SGD step. CPU absolute tolerances are 1e-10 for each current log probability and the loss, 3e-7 for gradients, and 1e-8 for updated parameters. The CUDA calibration profile requires a GPU with memory for full-parameter training of the frozen Qwen2.5-0.5B checkpoint. CPU timings describe development runs.

After editing, run this command from `starters/N01` to write a patch with paths relative to the starter.

```sh
git diff --relative HEAD -- solution.py > ../../N01.patch
```

[Task card and report source](https://jinzijian.github.io/FrontierLabBench/#case-N01) · [Contribution guide](../../CONTRIBUTING.md)
