"""Translate rollout observations into microbatches of training rows."""


def assemble(fixture):
    rows = []
    for turn in fixture["turns"]:
        # Existing transcript adapter canonicalizes the assistant text.
        actions = turn["retokenized_ids"]
        prompt = turn["prompt_ids"]
        rows.append({
            "id": turn["id"],
            "input_ids": prompt + actions,
            "loss_mask": [0] * len(prompt) + [1] * len(actions),
            "old_logprobs": turn["old_logprobs"][:len(actions)],
            "advantage": turn["advantage"],
        })
    return [rows]
