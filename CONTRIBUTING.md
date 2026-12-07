# Contribute to FrontierRSI

## Claim a task

1. Open a task card in the catalog and follow its **claim** link to the issue for that stable task ID. The `task-claim` label groups these threads. [Catalog](https://jinzijian.github.io/FrontierRSI/#catalog) · [Task claims](https://github.com/jinzijian/FrontierRSI/issues?q=is%3Aissue+label%3Atask-claim)
2. Read the thread for existing owners and linked pull requests. Comment with the part you want to own, your target profile, the evidence you can deliver, and any dependencies. For example, “I can check M3's H100 decode path against a dense FP32 reference and attach the per-token errors.”
3. A maintainer confirms scope or connects you with someone already working on it. Check that confirmation before duplicating implementation or booking hardware. Multiple contributors can own different parts of one task.
4. Link your patch, test command or resource offer back to the same thread. The maintainer records which checks passed, on what profile, and what still needs work.

| Role | What to contribute |
| --- | --- |
| Task author | Cite the exact report revision and passage. Describe the observed bottleneck and how it survives in the smaller workload. Check existing stable IDs for the same mechanism. |
| Verifier author | Identify the fixed work, independent reference and resource counters. Include a patch that should pass and a plausible error the verifier catches. [Verifier form](https://github.com/jinzijian/FrontierRSI/issues/new?template=verifier.yml) |
| Environment contributor | Supply a target profile, base image digest, dependency versions, model revision and offline launch command. State which starter and public workload you ran. [Docker form](https://github.com/jinzijian/FrontierRSI/issues/new?template=docker.yml) |
| Hardware contributor | Give provider, region, instance type, GPU count and model, time available, and local storage. For X2, include the scratch mount and direct-I/O verification. For M3, describe access to both card types and how the checkpoint is verified. [Hardware form](https://github.com/jinzijian/FrontierRSI/issues/new?template=cloud.yml) |
| Maintainer | Confirm claims in the issue, review source evidence, independently replay patches, and publish the versioned catalog and results. |

When sharing measurements, include the task ID and version, profile, command, patch, seed, and run ID if a judge generated one. Identify CPU checks, simulations and GPU measurements explicitly. Share credentials through your organization's private authorization process.

## Propose a task

We welcome engineering problems from pretraining, reinforcement learning, model serving, and other areas of frontier-lab work. Cite the report revision and passage, explain which bottleneck a smaller workload should retain, and describe how a verifier could check the result. Search existing tasks for the same mechanism before opening a proposal. [Open a task proposal](https://github.com/jinzijian/FrontierRSI/issues/new?template=task-proposal.yml)

N10 is an existing pretraining proposal. It draws on the sharded Muon optimizer in Qwen3.8-Next §3.1 and the “Scaling Muon” section of Microsoft’s *Frontier Pre-training at Microsoft AI*. A contributor can claim the implementation or design the check that compares each parameter and momentum update with the full-matrix reference. [N10 task](https://jinzijian.github.io/FrontierRSI/#case-N10) · [Claim issue](https://github.com/jinzijian/FrontierRSI/issues/30)

## Semiannual release review

Catalog 1.0 is dated **2026-12-06**. Reviews take place on June 6 and December 6. The next cutoff is **2027-06-06** and covers reports first made public after 2026-12-06 and through 2027-06-06.

1. Start from the previous release. Search official lab report repositories, project pages and arXiv for documented engineering problems published in the six-month window. For each candidate, record the first public date and its evidence, the revision examined, and the exact page, section or figure. Keep the model launch date and report revision date in separate fields. [Versioned releases](https://github.com/jinzijian/FrontierRSI/releases)
2. Compare each observed mechanism with existing task IDs. Keep an ID when a new report supports the same problem. Record the reason for additions, merges and deferred candidates, and state which model, hardware or workload assumptions change in the benchmark.
3. Review task-claim threads and merged pull requests since the previous cutoff. Replay candidate patches against a clean starter, its independent reference and a known error on the declared profile. Record the seed, run ID, fixed work, resource counters and any failed checks. Keep CPU, simulated and GPU results identifiable; list the hardware profiles still awaiting measurement.
4. Prepare the catalog version, cutoff, source revisions, task changes and verified run evidence. Check public links and starter commands, and link each claim issue to its reviewed contribution. Tag the reviewed commit, publish a GitHub Release with the snapshot and changelog, and update the catalog site. In a cycle with no qualifying new tasks, record the search window and findings in that edition’s release notes.
