window.FLB_CASES = {
  X2: {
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
