"use strict";

const byId = (id) => document.getElementById(id);
const catalog = window.FLB_CATALOG;
const tasks = catalog.tasks;
if (catalog.version) {
  document.title = `FrontierRSI ${catalog.version} — Engineering problems from frontier AI labs`;
  for (const item of document.querySelectorAll("[data-edition]"))
    item.textContent = catalog.version;
}
for (const [selector, date] of [
  ["[data-snapshot]", catalog.snapshot],
  ["[data-next-update]", catalog.next_update],
]) {
  if (date)
    document.querySelectorAll(selector).forEach((time) => {
      time.dateTime = date;
      time.textContent = date;
    });
}
const cases = window.FLB_CASES;
const repo = window.FLB_REPO || "https://github.com/jinzijian/FrontierRSI";
const tabs = [...document.querySelectorAll("[data-example]")];
const examples = {
  X2: { area: "Storage I/O", outcomes: ["passed", "passed", "rejected"] },
  M3: {
    area: "Numerical precision",
    outcomes: ["passed", "rejected", "limit"],
  },
  N01: { area: "Training data", outcomes: ["passed", "rejected", "limit"] },
};
const statusName = {
  executable: "CPU starter",
  catalogued: "Proposed",
  calibrated: "Calibrated",
  released: "Released",
};
const pretrainingTask = tasks.find((task) => task.id === "N10");
if (pretrainingTask) {
  byId("pretraining-title").textContent = pretrainingTask.id + " · " + pretrainingTask.title;
  byId("pretraining-status").textContent = statusName[pretrainingTask.maturity];
}
const state = { example: "X2", view: "checks", page: 1 };
const pageSize = 8;
const detail = byId("detail");
let returnFocus = null;
let previousHash = "#catalog";

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function claimLink(task, className, text) {
  const link = element("a", className, text);
  link.href = task.claim_issue_url;
  link.setAttribute("aria-label", "Claim " + task.id + " on GitHub");
  return link;
}

function renderOutput() {
  const demo = cases[state.example];
  const codeView = state.view === "code";
  const trace = state.view === "trace";
  for (const view of ["checks", "trace", "code"]) {
    byId("show-" + view).setAttribute(
      "aria-pressed",
      String(state.view === view),
    );
  }
  byId("console-title").textContent = codeView
    ? "Public starter"
    : "Verifier output";
  byId("console-scope").textContent = codeView ? "solution.py" : "cpu-smoke";
  if (codeView) {
    const source = element(
      "pre",
      "source-code",
      window.FLB_STARTERS[state.example].trimEnd(),
    );
    source.tabIndex = 0;
    source.setAttribute("aria-label", state.example + " public solution.py");
    byId("console-data").replaceChildren(source);
    return;
  }
  const lines = trace ? demo.steps : demo.evidence;
  byId("console-data").replaceChildren(
    ...lines.map((entry, index) => {
      const type = trace ? "trace" : examples[state.example].outcomes[index];
      const marker = { passed: "✓", rejected: "×", limit: "·", trace: "›" }[
        type
      ];
      const row = element("div", "result-line " + type);
      const symbol = element("span", "signal", marker);
      symbol.setAttribute("aria-hidden", "true");
      row.append(
        symbol,
        element("span", "", entry.label),
        element("strong", "", entry.value),
      );
      if (entry.note) row.append(element("span", "trace-note", entry.note));
      return row;
    }),
  );
}

function showExample(id, view = "checks") {
  state.example = id;
  state.view = view;
  tabs.forEach((tab) => {
    const selected = tab.dataset.example === id;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
  const demo = cases[id];
  byId("case-panel").setAttribute("aria-labelledby", "tab-" + id);
  byId("case-kind").textContent = examples[id].area;
  byId("case-title").textContent = demo.name;
  byId("case-task").textContent = demo.task;
  byId("case-verify").textContent = demo.verify;
  byId("case-card").href = "#case-" + id;
  byId("case-source").textContent = demo.source.label + " ↗";
  byId("case-source").href = demo.source.url;
  byId("case-artifact").href = demo.artifact;
  byId("starter-command").textContent = demo.command;
  byId("starter-files").href = repo + "/tree/main/starters/" + id;
  byId("copy-command").textContent = "Copy";
  renderOutput();
}

function selectExample(tab) {
  showExample(tab.dataset.example);
  history.replaceState(null, "", "#example-" + tab.dataset.example);
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectExample(tab));
  tab.addEventListener("keydown", (event) => {
    const next = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    tabs[next].focus();
    selectExample(tabs[next]);
  });
});
byId("inspect-trace").addEventListener("click", () =>
  showExample("X2", "trace"),
);
for (const view of ["checks", "trace", "code"]) {
  byId("show-" + view).addEventListener("click", () => {
    state.view = view;
    renderOutput();
  });
}
byId("copy-command").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  try {
    await navigator.clipboard.writeText(cases[state.example].command);
    button.textContent = "Copied";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(byId("starter-command"));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    button.textContent = "Command selected";
  }
});

function matchedTasks() {
  const terms = byId("search").value.toLowerCase().trim().split(/\s+/);
  const area = byId("topic-filter").value;
  const status = byId("status-filter").value;
  return tasks.filter((t) => {
    if ((area && !t.topics.includes(area)) || (status && t.maturity !== status))
      return false;
    const text = [
      t.id,
      t.title,
      t.prompt,
      ...t.topics,
      ...t.hardware,
      t.cloud,
      ...t.sources.map((s) => s.title),
    ]
      .join(" ")
      .toLowerCase();
    return terms.every((term) => text.includes(term));
  });
}

function pageButton(targetPage) {
  const button = element("button", "", String(targetPage));
  button.type = "button";
  button.setAttribute("aria-label", "Go to page " + targetPage);
  if (targetPage === state.page) button.setAttribute("aria-current", "page");
  button.addEventListener("click", () => {
    state.page = targetPage;
    renderRegistry();
    byId("pagination")
      .querySelector('[aria-current="page"]')
      .focus({ preventScroll: true });
    byId("catalog").scrollIntoView({ block: "start" });
  });
  return button;
}

function renderRegistry() {
  const matches = matchedTasks();
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  state.page = Math.min(pages, state.page);
  const start = (state.page - 1) * pageSize;
  const visible = matches.slice(start, start + pageSize);
  byId("rows").replaceChildren(
    ...visible.map((t) => {
      const row = element("tr");
      const taskCell = element("td");
      const link = element("a", "", t.title);
      link.href = "#case-" + t.id;
      link.setAttribute("aria-haspopup", "dialog");
      taskCell.append(link);
      const status = element("td");
      status.append(
        element(
          "span",
          "status " + (t.maturity === "catalogued" ? "" : "available"),
          statusName[t.maturity],
        ),
      );
      const claim = element("td", "claim-col");
      claim.append(claimLink(t, "claim-link", "Claim ↗"));
      row.append(
        element("td", "", t.id),
        taskCell,
        element("td", "area-col", t.topics[0]),
        status,
        claim,
      );
      row.addEventListener("click", (event) => {
        if (event.target.closest("a")) return;
        link.click();
      });
      return row;
    }),
  );
  byId("empty").hidden = visible.length > 0;
  byId("result-count").textContent = matches.length
    ? start +
      1 +
      "–" +
      (start + visible.length) +
      " of " +
      matches.length +
      " tasks"
    : "0 tasks";
  byId("pagination").replaceChildren();
  if (pages > 1) {
    for (let i = 1; i <= pages; i++) byId("pagination").append(pageButton(i));
  }
}

function filterChanged() {
  state.page = 1;
  renderRegistry();
}
byId("search").addEventListener("input", filterChanged);
byId("topic-filter").addEventListener("change", filterChanged);
byId("status-filter").addEventListener("change", filterChanged);
byId("reset-search").addEventListener("click", () => {
  for (const id of ["search", "topic-filter", "status-filter"])
    byId(id).value = "";
  filterChanged();
  byId("search").focus();
});
[...new Set(tasks.flatMap((task) => task.topics))].sort().forEach((topic) => {
  byId("topic-filter").add(new Option(topic, topic));
});

function renderDetails(task) {
  const body = byId("detail-body");
  const title = element("h2", "", task.title);
  title.id = "detail-title";
  const subhead = (name) => element("h3", "detail-subhead", name);
  const metrics = element("ul", "detail-list");
  metrics.append(...task.metrics.map((m) => element("li", "", m)));
  body.replaceChildren(
    element(
      "p",
      "detail-meta",
      [task.id, statusName[task.maturity], ...task.topics].join(" / "),
    ),
    title,
    element("p", "detail-text", task.prompt),
    subhead("What the verifier checks"),
    element("p", "detail-text", task.oracle),
    metrics,
    subhead("Target hardware"),
    element("p", "detail-text", task.cloud),
    subhead("Report evidence"),
  );
  for (const source of task.sources) {
    const paragraph = element("p", "detail-source");
    const link = element("a", "", source.title + " ↗");
    link.href = source.url;
    paragraph.append(link, element("span", "", source.locator));
    body.append(paragraph);
  }
  if (cases[task.id]) {
    body.append(subhead("Public CPU run"));
    const controls = element("div", "detail-actions");
    const starter = element("a", "button secondary", "Starter files ↗");
    starter.href = repo + "/tree/main/starters/" + task.id;
    const record = element("a", "button secondary", "Verifier record ↗");
    record.href = cases[task.id].artifact;
    controls.append(starter, record);
    body.append(controls);
  }
  body.append(subhead("Contribute to " + task.id));
  const actions = element("div", "detail-actions");
  actions.append(
    claimLink(task, "button primary", "Claim " + task.id + " on GitHub ↗"),
  );
  body.append(
    element(
      "p",
      "detail-text",
      "Comment on this issue with the part you want to own. Confirm scope with a maintainer and link your pull request in the same thread.",
    ),
    actions,
  );
}

function route() {
  if (location.hash === "#hardware") byId("hardware").open = true;
  const task = tasks.find((t) => location.hash === "#case-" + t.id);
  if (task) {
    renderDetails(task);
    if (!detail.open) detail.showModal();
    detail.scrollTop = 0;
    byId("close-detail").focus({ preventScroll: true });
  } else if (detail.open) {
    detail.close();
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  }
  const example = tabs.find(
    (tab) => location.hash === "#example-" + tab.dataset.example,
  );
  if (example) {
    showExample(example.dataset.example);
    byId("examples").scrollIntoView({ block: "start" });
  }
}

document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#case-"]');
  if (link) {
    returnFocus = link;
    previousHash = location.hash;
  }
});
function dismissDetails() {
  if (returnFocus && history.length > 1) {
    history.back();
  } else {
    history.replaceState(null, "", previousHash || "#catalog");
    route();
    byId("catalog").scrollIntoView();
  }
}
byId("close-detail").addEventListener("click", dismissDetails);
detail.addEventListener("cancel", (event) => {
  event.preventDefault();
  dismissDetails();
});
detail.addEventListener("click", (event) => {
  if (event.target !== detail) return;
  const box = detail.getBoundingClientRect();
  if (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  )
    dismissDetails();
});
document.querySelectorAll("[data-form]").forEach((link) => {
  link.href = repo + "/issues/new?template=" + link.dataset.form + ".yml";
});
document.querySelectorAll("[data-repo-path]").forEach((link) => {
  link.href = repo + link.dataset.repoPath;
});
window.addEventListener("hashchange", route);
showExample("X2");
renderRegistry();
route();
