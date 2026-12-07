window.FLB_CASES = {
  X2: {
    name: "用六个 KV 缓存槽完成解码",
    task: "解码器需要访问 19 个不同的 KV 页，显存只能容纳 4 页，主存只能容纳 2 页。请实现预读和淘汰策略。每层公开所需页号后，策略才能安排读取。",
    verify: "用零填充冷页的补丁也能生成全部 12 个输出。裁判对注意力算子实际读到的字节计算摘要，在第 0 层消费第 3 页时检出了首处错误。",
    source: {
      label: "MiniMax M4 · §3.3.2，图 11",
      url: "https://github.com/MiniMax-AI/MiniMax-M4/blob/8ec83a291b93a335f62850d78fb46895af75c4b7/docs/MiniMax_M4_Technical_Report.pdf#page=21",
    },
    steps: [
      { label: "公开所需页号", value: "3 和 7", note: "会话 0 · 词元 0 · 第 0 层" },
      { label: "注意力读取", value: "第 3 页", note: "裁判对该页的 4 KiB 数据计算摘要。" },
      { label: "零填充补丁", value: "摘要不符", note: "24 次页面消费事件中，通过核验的有 0 次。" },
    ],
    evidence: [
      { label: "按需读取", value: "读取 31 次 · 核验通过 24/24" },
      { label: "提前读取", value: "读取 50 次 · 核验通过 24/24" },
      { label: "零填充", value: "读取 0 次 · 核验通过 0/24" },
    ],
    command: "cd starters/X2 && python3 dev.py",
    artifact: "evidence/X2.json",
  },
  M3: {
    name: "先计算动作概率，再强制选中动作",
    task: "训练端用完整的因果前缀计算概率，采样端逐个词元解码。即使两端采用不同的归约顺序，也要让它们为每个指定词元算出一致的对数概率。",
    verify: "CPU 裁判用全词表参考结果核对 80 个分数。词元 27 的概率约为 1.13%，如果先强制选中它再计算概率，结果会变成 100%。",
    source: {
      label: "Microsoft Rocket · 训推数值一致性，图 6",
      url: "https://microsoft.ai/news/rl-infrastructure-at-microsoft-ai/",
    },
    steps: [
      { label: "指定目标", value: "词元 27", note: "请求 1 · 第 0 步" },
      { label: "选中之前", value: "−4.487366", note: "参考对数概率，单位为 nat。" },
      { label: "强制选中之后", value: "0.000000", note: "只剩一个可选词元时，它的概率为 1。" },
    ],
    evidence: [
      { label: "数值对齐补丁", value: "最大误差 8.88 × 10⁻¹⁶ nat" },
      { label: "强制选词补丁", value: "最大误差 6.3483 nat" },
      { label: "误差上限", value: "0.00002 nat" },
    ],
    command: "cd starters/M3 && python3 worker.py < example.json",
    artifact: "evidence/M3.json",
  },
  N01: {
    name: "重新分词后保留两个原始动作",
    task: "工具调用结束后，对话模板重新编码相同文本，把两个采样动作合并成一个词元。请构建训练批次，保留每个原始动作当时可见的上下文、词元 ID 和旧策略对数概率。",
    verify: "裁判重放六轮对话，核对全部 15 个动作、梯度和一次参数更新。重新编码文本会漏掉一个动作，梯度分量的最大误差达到 0.01837。",
    source: {
      label: "Mistral Large 4 · §4.4.2，第 15 页",
      url: "https://huggingface.co/mistralai/Mistral-Large-4-1T-A52B/resolve/af26e7869af601441d5cdf75a1272469ddc3d059/assets/technical_report.pdf#page=15",
    },
    steps: [
      { label: "解码文本", value: '" b"', note: "一个空格，后接小写字母 b。" },
      { label: "采样时", value: "[220, 65]", note: "两个动作各有自己的采样对数概率。" },
      { label: "重新编码后", value: "[293]", note: "一个词元解码后得到相同的两个字符。" },
    ],
    evidence: [
      { label: "保留原始动作", value: "15/15 · 梯度误差 9.13 × 10⁻¹²" },
      { label: "重新编码动作", value: "14/15 · 梯度误差 0.01837" },
      { label: "梯度误差上限", value: "3 × 10⁻⁷" },
    ],
    command: "cd starters/N01 && python3 develop.py",
    artifact: "evidence/N01.json",
  },
};
