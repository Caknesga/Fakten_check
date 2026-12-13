"use strict";

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function externalLink(label, url, className) {
  const link = element("a", className, label);
  link.href = url.href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

function hostname(url) {
  return url.hostname.replace(/^www\./, "");
}

const dateFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short"
});

function checkTime(timestamp) {
  const time = element("time", null, dateFormat.format(new Date(timestamp)));
  time.dateTime = timestamp;
  return time;
}

function renderSources(title, sources) {
  const section = element("section", "source-group");
  section.append(element("h5", null, title));

  const list = element("ul");
  for (const source of sources || []) {
    const url = safeUrl(source.url);
    if (!url) continue;
    const item = element("li");
    item.append(externalLink(source.title || url.hostname, url));
    item.append(element("span", "source-domain", hostname(url)));
    if (source.statement) item.append(element("p", "source-note", source.statement));
    list.append(item);
  }
  section.append(list.childElementCount ? list : element("p", null, "No references listed."));
  return section;
}

function renderClaim(claim) {
  const section = element("section", "claim");
  section.dataset.tone = reviewStatus({ claims: [claim] }).tone;
  const heading = element("div", "claim-heading");
  heading.append(
    element("h3", "section-label", "Reviewed claim"),
    element("span", "rating", CLAIM_LABELS[claim.verdict] || CLAIM_LABELS.unklar)
  );
  section.append(heading, element("blockquote", null, claim.translation || claim.quote));

  if (claim.translation) {
    const original = element("details", "original");
    const quote = element("p", null, claim.quote);
    quote.lang = "de";
    original.append(element("summary", null, "Original quote in German"), quote);
    section.append(original);
  }
  if (claim.explanation) {
    section.append(
      element("h4", "claim-subheading", "Why this rating"),
      element("p", "explanation", claim.explanation)
    );
  }

  const sources = element("div", "source-groups");
  sources.append(
    renderSources("Supporting references", claim.supporting),
    renderSources("Opposing references", claim.contradicting)
  );
  section.append(element("h4", "claim-subheading", "Evidence and references"), sources);
  return section;
}

const historyList = document.getElementById("history-list");
const sampleHistory = document.getElementById("sample-history");
const report = document.getElementById("report");
const exampleReport = document.getElementById("example-report");
const reportNav = document.getElementById("report-nav");
const reportLinks = new Map();
const example = DEMO_CASES.find(demo => demo.id === "sciencedirect");
let history = new Map();
let current;

function historyItem(demo, saved) {
  const item = element("li");
  const link = element("a", "case-link", demo.title);
  link.href = "#" + demo.id;
  reportLinks.set(demo, link);
  link.append(element("span", "case-domain", hostname(new URL(demo.url))));
  const status = reviewStatus(saved);
  const rating = element("span", "history-rating", status.title);
  rating.dataset.tone = status.tone;
  const meta = element("span", "history-meta");
  meta.append(rating, checkTime(saved.checkedAt));
  link.append(meta);
  item.append(link);
  return item;
}

function renderHistory() {
  reportLinks.clear();
  historyList.replaceChildren(...Array.from(history, ([demo, saved]) => historyItem(demo, saved)));
  sampleHistory.hidden = history.size > 0;
}

function reportFact(label, value) {
  const fact = element("div", "report-fact");
  const description = element("dd");
  if (typeof value === "string") description.textContent = value;
  else description.append(value);
  fact.append(element("dt", null, label), description);
  return fact;
}

function renderPage() {
  const selected = DEMO_CASES.find(demo => "#" + demo.id === location.hash);
  const latest = history.keys().next().value || example;
  current = selected || (location.hash && current) || latest;
  for (const [demo, link] of reportLinks) {
    if (demo === current) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }

  const showExample = current === example;
  exampleReport.hidden = !showExample;
  reportNav.hidden = !showExample;
  report.hidden = showExample;
  if (showExample) {
    document.title = "Worth a second look | BAware";
    return;
  }

  const saved = history.get(current);
  const review = saved || current;
  const status = reviewStatus(review);
  const header = element("header", "report-header");
  const title = element("h2", null, current.title);
  title.id = "report-title";
  const rating = element("span", "rating", status.title);
  rating.dataset.tone = status.tone;
  header.append(title, rating, element("p", "report-summary", status.reason));

  const facts = element("dl", "report-facts");
  const pageUrl = new URL(current.url);
  const count = current.claims.length;
  facts.append(
    reportFact("Original page", externalLink(hostname(pageUrl), pageUrl, "page-link")),
    reportFact("Claim coverage", saved
      ? `${saved.claims.length} of ${count} matched`
      : `${count} prepared ${count === 1 ? "claim" : "claims"}`),
    reportFact("Last checked", saved ? checkTime(saved.checkedAt) : "No saved check")
  );
  header.append(facts);

  report.replaceChildren(header, ...review.claims.map(renderClaim));
  document.title = current.title + " | BAware";
}

function loadHistory(cache = {}) {
  const savedReports = [];
  for (const demo of DEMO_CASES) {
    const saved = cache[normUrl(demo.url)];
    const time = Date.parse(saved?.checkedAt);
    if (saved?.claims?.length && Number.isFinite(time)) {
      savedReports.push({ demo, saved, time });
    }
  }
  savedReports.sort((a, b) => b.time - a.time);
  history = new Map(savedReports.map(({ demo, saved }) => [demo, saved]));
  renderHistory();
  renderPage();
}

window.addEventListener("hashchange", renderPage);
renderPage();

function connectLocalHistory() {
  const runtime = globalThis.chrome?.runtime;
  let extensionId = new URLSearchParams(location.search).get("extension");
  try {
    extensionId ||= localStorage.getItem("baware-extension");
  } catch {
    // The link can still connect when browser storage is blocked.
  }
  if (!runtime?.sendMessage || !/^[a-p]{32}$/.test(extensionId || "")) {
    return;
  }

  async function refreshHistory() {
    try {
      const response = await runtime.sendMessage(extensionId, { type: "report-history" });
      if (!response?.cache) return;
      loadHistory(response.cache);
      try {
        localStorage.setItem("baware-extension", extensionId);
      } catch {
        // The connection remains usable for this page.
      }
    } catch {
      // The sample history stays visible until saved checks become available.
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) void refreshHistory();
  });
  void refreshHistory();
}

const storage = globalThis.chrome?.storage;
if (storage?.local) {
  let historyUpdated = false;
  storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.cache) {
      historyUpdated = true;
      loadHistory(changes.cache.newValue);
    }
  });
  storage.local.get("cache").then(({ cache }) => {
    if (!historyUpdated) loadHistory(cache);
  }).catch(() => {});
} else if (location.origin === LOCAL_REPORT_URL.origin) {
  connectLocalHistory();
}

const filters = document.getElementById("claim-filters");
filters.addEventListener("click", event => {
  const button = event.target.closest("button[data-filter]");
  if (!button) return;
  for (const filter of filters.querySelectorAll("button")) {
    filter.setAttribute("aria-pressed", String(filter === button));
  }
  const kind = button.dataset.filter;
  for (const claim of document.getElementById("example-claims").children) {
    claim.hidden = kind !== "all" && claim.dataset.kind !== kind;
  }
});

const reasonOptions = {
  fake: { title: "Why does it feel fake to you?", tags: ["Numbers don't match", "No source given", "Looks AI-made", "Other outlets disagree"] },
  unsure: { title: "What makes you unsure?", tags: ["Can't find the source", "Need more context", "Conflicting reports", "Unclear wording"] },
  right: { title: "Why does it seem right to you?", tags: ["Source checks out", "Numbers match", "Clear methods", "Other outlets confirm it"] }
};
const readerVotes = document.getElementById("reader-votes");
const tags = document.getElementById("reason-tags");
const reason = document.getElementById("reason-input");
const reasonStatus = document.getElementById("reason-status");

readerVotes.addEventListener("change", event => {
  const option = reasonOptions[event.target.value];
  if (!option) return;
  for (const label of readerVotes.querySelectorAll("label")) {
    label.querySelector("small").textContent = label.querySelector("input").checked ? "Your vote" : "Choose";
  }
  document.getElementById("reason-title").textContent = option.title;
  tags.replaceChildren(...option.tags.map(text => {
    const tag = element("button", null, text);
    tag.type = "button";
    tag.setAttribute("aria-pressed", "false");
    return tag;
  }));
  reasonStatus.textContent = "";
});

tags.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (button) button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true"));
});

reason.addEventListener("input", () => {
  document.getElementById("character-count").textContent = reason.value.length;
  reasonStatus.textContent = "";
});

document.getElementById("add-reason").addEventListener("click", () => {
  if (!reason.value.trim()) {
    reason.focus();
    return;
  }
  reasonStatus.textContent = "Reason entered for this preview.";
});

document.getElementById("reader-reasons").addEventListener("click", event => {
  const button = event.target.closest(".reactions button");
  if (!button) return;
  const selected = button.getAttribute("aria-pressed") !== "true";
  for (const reaction of button.parentElement.children) {
    reaction.setAttribute("aria-pressed", String(reaction === button && selected));
  }
});

document.getElementById("copy-citation").addEventListener("click", async event => {
  const button = event.currentTarget;
  try {
    await navigator.clipboard.writeText(document.getElementById("citation").innerText);
    button.textContent = "Citation copied";
  } catch {
    button.textContent = "Select the citation to copy it";
  }
});

document.getElementById("export-report").addEventListener("click", () => window.print());
document.getElementById("export-ai").addEventListener("click", () => {
  document.body.classList.add("print-ai");
  window.print();
  document.body.classList.remove("print-ai");
});
