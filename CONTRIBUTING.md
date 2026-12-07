# 参与 FrontierLabBench

在[题库](https://jinzijian.github.io/FrontierLabBench/#catalog)选一道题，从题卡里的入口创建预填题号的 Issue。也可以直接选择以下表单。

- [贡献 verifier](https://github.com/jinzijian/FrontierLabBench/issues/new?template=verifier.yml)。描述固定工作量、独立参考和资源计数。提供一份可通过的补丁、一份应被拒绝的补丁，以及首个偏差的复现命令。
- [贡献 Docker 环境](https://github.com/jinzijian/FrontierLabBench/issues/new?template=docker.yml)。注明架构、驱动、CUDA、依赖、模型 revision 和镜像 digest，给出离线启动及验证命令。
- [贡献云硬件或实测](https://github.com/jinzijian/FrontierLabBench/issues/new?template=cloud.yml)。注明云服务、区域、实例型号、显卡数量与显存、NVMe 挂载和可用机时。M3 需要双卡型双向测量，X2 需要可归因的本地盘读数。

Issue 内容公开。使用 GitHub 用户名跟进；访问凭据请通过所属平台的私有授权流程处理。公开开发样例位于 [starters](starters)。
