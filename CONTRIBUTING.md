# Contribute to FrontierLabBench

Choose a task in the [catalog](https://jinzijian.github.io/FrontierLabBench/#catalog). Each task card links its report, identifies the required hardware, and opens a GitHub issue form with the task ID already filled in. Maintainers can follow up in the issue thread.

| Contribution | What to include |
| --- | --- |
| [Build a verifier](https://github.com/jinzijian/FrontierLabBench/issues/new?template=verifier.yml) | Identify the work that must finish, the independent reference, and the resource counters. Describe one patch that should pass and one plausible error the verifier should catch. A command that reproduces the first discrepancy helps reviewers. |
| [Package a Docker environment](https://github.com/jinzijian/FrontierLabBench/issues/new?template=docker.yml) | Give the target profile, base image digest, runtime and dependency versions, model revision, and an offline launch command. State which public starter and workload you ran. |
| [Offer cloud hardware or measurements](https://github.com/jinzijian/FrontierLabBench/issues/new?template=cloud.yml) | Give the provider, region, instance type, GPU model and count, available time, and local storage. For X2, include the scratch mount and how you verified physical reads. For M3, explain how the runner accesses both card types and checks that both paths loaded identical weights. |

For example, an AWS hardware offer can specify the EC2 instance type, region, GPU memory, and whether the proposed scratch volume is local NVMe instance storage. A single GPU can support N01. M3's heterogeneous measurement requires both an A100 and an H100.

When sharing results, include the task and version, profile, command, patch, seed, and run ID if a judge generated one. Label CPU checks, simulations, and GPU measurements explicitly. Issue threads are public. Share access credentials through your organization's private authorization process.
