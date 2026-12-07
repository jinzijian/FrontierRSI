"use strict";

const pageSize = 6;
const state = { tasks: [], status: "all", topic: "", query: "", page: 1 };
const detail = document.getElementById("detail");
const statuses = { catalogued: "待接入", executable: "已接入", calibrated: "已校准", released: "已发布" };
const forms = { verifier: "验证器", docker: "Docker 环境", cloud: "云端硬件" };
let returnFocus = null;

function el(tag, className = "", text = "") {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function list(value) {
  return Array.isArray(value) ? value : value ? [value] : [];
}

function repository() {
  if (!window.FLB_REPO) return null;
  try {
    const url = new URL(window.FLB_REPO);
    if (url.protocol === "https:" && url.hostname === "github.com" && /^\/[\w.-]+\/[\w.-]+\/?$/.test(url.pathname)) {
      return url.origin + url.pathname.replace(/\/$/, "");
    }
  } catch { /* No repository has been configured. */ }
  return null;
}

function issueURL(kind, id) {
  const repo = repository();
  if (!repo) return null;
  const target = new URL(repo + "/issues/new");
  target.searchParams.set("template", kind + ".yml");
  if (id) {
    target.searchParams.set("task", id);
    target.searchParams.set("title", "[" + id + "] " + forms[kind]);
  }
  return target.href;
}

function wireIssue(link, kind, id) {
  const url = issueURL(kind, id);
  if (url) link.href = url;
  else {
    link.textContent = "GitHub 表单待配置";
    link.setAttribute("aria-disabled", "true");
    link.removeAttribute("href");
  }
}

function svgNode(tag, attrs, text) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  if (text) node.textContent = text;
  return node;
}

function drawTokens(ids = false) {
  const map = document.getElementById("token-map");
  const original = [["äß",68947],["e",68],...Array.from({length:6},()=>["ä",2305])];
  const canonical = [["ä",2305],["ße",23455],...Array.from({length:3},()=>["ää",42443])];
  const layout = row => {
    let at = 0;
    return row.map(([label, id]) => {
      const from = at;
      at += label.length;
      return { label, id, from, to:at, x:from*48+2, width:(at-from)*48-4, center:(from+at)*24 };
    });
  };
  const top = layout(original), bottom = layout(canonical);
  map.replaceChildren();
  for (let character = 0; character < 9; character++) {
    const a = top.find(item => item.to > character);
    const b = bottom.find(item => item.to > character);
    const delta = 2 * (character - a.from) - (a.to - a.from - 1);
    const x1 = a.center + delta*4;
    const x2 = b.center + (2*(character-b.from)-(b.to-b.from-1))*4;
    map.append(svgNode("path",{ d:"M "+x1+" 28 C "+x1+" 53, "+x2+" 44, "+x2+" 69",
      stroke:"#8fa689", "stroke-width":1.8, fill:"none" }));
  }
  for (const [row, y, fill, stroke, ink] of [[top,1,"#c2f56a","#c2f56a","#19241e"],[bottom,69,"#26352b","#8fa48c","#e9f2e5"]]) {
    for (const token of row) {
      map.append(svgNode("rect", {x:token.x,y,width:token.width,height:27,rx:2,fill,stroke}));
      map.append(svgNode("text", {x:token.center,y:y+18.2,fill:ink,"font-size":ids?"11.5":"15.5",
        "font-weight":600,"text-anchor":"middle"},String(ids?token.id:token.label)));
    }
  }
}

function visibleTasks() {
  return state.tasks.filter(task => {
    const current = task.maturity === "catalogued" ? "catalogued" : "executable";
    if (state.status !== "all" && state.status !== current) return false;
    if (state.topic && !list(task.topics).includes(state.topic)) return false;
    const keywords = [task.id,task.title,task.prompt,task.cloud,...list(task.hardware),...list(task.topics),
      ...list(task.sources).map(src => src.title)].join(" ").toLowerCase();
    return state.query.trim().toLowerCase().split(/\s+/).every(term => keywords.includes(term));
  });
}

function statusChip(task) {
  return el("span", "status" + (task.maturity === "catalogued" ? "" : " live"), statuses[task.maturity] || task.maturity);
}

function pageButton(label, disabled, action) {
  const btn = el("button","pager-button",label);
  btn.type = "button";
  btn.disabled = disabled;
  btn.addEventListener("click", action);
  return btn;
}

function renderCatalog() {
  const matches = visibleTasks();
  const pages = Math.max(1, Math.ceil(matches.length/pageSize));
  state.page = Math.min(state.page,pages);
  const start = (state.page-1)*pageSize;
  const body = document.getElementById("rows");
  const pagination = document.getElementById("pagination");
  body.replaceChildren();
  pagination.replaceChildren();
  document.getElementById("result-count").textContent = matches.length ? "显示 "+(start+1)+"–"+Math.min(start+pageSize,matches.length)+" / "+matches.length+" 道题" : "0 道题";
  if (!matches.length) {
    body.append(el("p","empty","没有匹配题目。可以清空搜索或更换主题。"));
    return;
  }
  for (const task of matches.slice(start,start+pageSize)) {
    const row = el("button","task-row");
    row.type = "button";
    row.setAttribute("aria-haspopup","dialog");
    row.setAttribute("aria-label",task.id+" "+task.title+"，查看题卡");
    const text = el("span","task-body");
    text.append(el("span","task-name",task.title), el("span","topics",list(task.topics).join(" / ")));
    row.append(el("span","task-id",task.id),text,statusChip(task),el("span","row-plus","+"));
    row.addEventListener("click", () => {
      returnFocus = row;
      window.location.hash = "case-" + task.id;
    });
    body.append(row);
  }
  if (pages > 1) {
    function change(delta) {
      state.page += delta;
      renderCatalog();
      const rows = document.getElementById("rows");
      rows.querySelector("button")?.focus({preventScroll:true});
      rows.scrollIntoView({block:"nearest"});
    }
    pagination.append(pageButton("上一页",state.page===1,()=>change(-1)),
      el("span","","第 "+state.page+" / "+pages+" 页"),pageButton("下一页",state.page===pages,()=>change(1)));
  }
}

function details(task) {
  const root = document.getElementById("detail-content");
  const head = el("div","detail-head"), id = el("p","",task.id);
  id.append(statusChip(task));
  const close = el("button","close","×");
  close.type = "button";
  close.setAttribute("aria-label","关闭题卡");
  close.addEventListener("click",()=>detail.close());
  head.append(id,close);
  const main = el("div","detail-main");
  const title = el("h2","",task.title);
  title.id = "detail-title";
  main.append(title,el("p","",task.prompt));
  if (task.id === "N01") {
    main.append(el("div","callout","CPU 实测中，Qwen2.5-0.5B 一轮生成的 8 个动作被重新编码为 5 个。两轮训练仅更新最终 RMSNorm 的 896 个参数时，最大绝对梯度差为 0.154581。"));
  }
  const chips = el("div","detail-chips");
  for (const word of [...list(task.hardware), "批次 "+task.wave]) chips.append(el("span","",word));
  main.append(el("h3","","运行资源"),chips);
  if (task.cloud) main.append(el("p","",task.cloud));
  main.append(el("h3","","验收方式"),el("p","",task.oracle));
  if (list(task.metrics).length) {
    const metrics = el("ul");
    for (const metric of list(task.metrics)) metrics.append(el("li","",metric));
    main.append(metrics);
  }
  main.append(el("h3","","报告出处"));
  const sources = el("ul","source-list");
  for (const source of list(task.sources)) {
    const li = el("li"), a = el("a","",source.title);
    try {
      const url = new URL(source.url);
      if (["https:","http:"].includes(url.protocol)) a.href = url.href;
    } catch { /* The locator remains available if the URL is omitted. */ }
    li.append(a,el("small","",source.locator));
    sources.append(li);
  }
  main.append(sources,el("h3","","认领这道题"));
  const actions = el("div","detail-actions");
  for (const [kind,label] of Object.entries(forms)) {
    const a = el("a","",label+"表单");
    wireIssue(a,kind,task.id);
    actions.append(a);
  }
  main.append(actions);
  if (repository() && ["N01","M3","X2"].includes(task.id)) {
    const starter = el("a", "inline-link", "查看公开 starter 与运行说明");
    starter.href = repository() + "/tree/main/starters/" + task.id;
    main.append(starter);
  }
  root.replaceChildren(head,main);
  if (!detail.open) detail.showModal();
  detail.scrollTop = 0;
  close.focus({preventScroll:true});
}

function readRoute() {
  const match = /^#case-([A-Z][0-9]+)$/.exec(window.location.hash);
  if (match) {
    const task = state.tasks.find(t => t.id === match[1]);
    if (task) details(task);
  } else if (detail.open) {
    detail.close();
  }
}

async function loadCatalog() {
  try {
    let data = window.FLB_CATALOG;
    if (!data) {
      const response = await fetch("./catalog.json");
      if (!response.ok) throw new Error("catalog unavailable");
      data = await response.json();
    }
    if (!Array.isArray(data.tasks)) throw new Error("invalid catalog");
    const priority = ["N01","M3","X2"];
    function rank(id) { const i = priority.indexOf(id); return i < 0 ? 3 : i; }
    state.tasks = data.tasks.slice().sort((a,b)=>rank(a.id)-rank(b.id) || a.id.localeCompare(b.id,"en",{numeric:true}));
    const topic = document.getElementById("topic");
    const topics = [...new Set(state.tasks.flatMap(task=>list(task.topics)))];
    for (const name of topics.sort((a,b)=>a.localeCompare(b,"zh"))) topic.add(new Option(name,name));
    const counts = {};
    counts.all = state.tasks.length;
    counts.catalogued = state.tasks.filter(t=>t.maturity==="catalogued").length;
    counts.executable = counts.all-counts.catalogued;
    for (const btn of document.querySelectorAll("[data-status]")) btn.querySelector("span").textContent = counts[btn.dataset.status];
    renderCatalog();
    readRoute();
  } catch {
    document.getElementById("result-count").textContent = "暂时无法载入题库";
    const p = el("p","empty","请刷新页面重试，或");
    const link = el("a","inline-link","读取题库数据");
    link.href = "./catalog.json";
    p.append(link);
    document.getElementById("rows").replaceChildren(p);
  }
}

drawTokens();
document.getElementById("toggle-map").addEventListener("click", e => {
  const button = e.currentTarget;
  const show = button.getAttribute("aria-pressed") !== "true";
  button.setAttribute("aria-pressed", String(show));
  button.textContent = show ? "显示字符" : "显示 token ID";
  drawTokens(show);
});
for (const link of document.querySelectorAll("[data-issue]")) wireIssue(link,link.dataset.issue);
for (const link of document.querySelectorAll("[data-repo]")) {
  if (repository()) { link.href = repository(); link.hidden = false; }
}
document.getElementById("search").addEventListener("input",e => {
  state.query = e.target.value;
  state.page = 1;
  renderCatalog();
});
document.getElementById("topic").addEventListener("change",e => {
  state.topic = e.target.value;
  state.page = 1;
  renderCatalog();
});
for (const button of document.querySelectorAll("[data-status]")) {
  button.addEventListener("click",()=> {
    state.status = button.dataset.status;
    state.page = 1;
    for (const other of document.querySelectorAll("[data-status]")) other.setAttribute("aria-pressed",String(button===other));
    renderCatalog();
  });
}
detail.addEventListener("click", e => { if (e.target===detail) detail.close(); });
detail.addEventListener("close",()=> {
  if (window.location.hash.startsWith("#case-")) history.replaceState(null,"",window.location.pathname+window.location.search+"#catalog");
  if (returnFocus?.isConnected) returnFocus.focus({preventScroll:true});
  returnFocus = null;
});
document.querySelector('a[href="#case-N01"]').addEventListener("click",e=>{returnFocus=e.currentTarget;});
window.addEventListener("hashchange",readRoute);
loadCatalog();
