const SECTIONS = [
  { key: "national", label: "National" },
  { key: "business", label: "Business" },
  { key: "sports", label: "Sports" },
  { key: "science_tech", label: "Science & Technology" },
];

const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function firstSentence(text) {
  const value = String(text || "").trim();
  if (!value) return "";
  const match = value.match(/^(.+?[.!?])(?:\s|$)/);
  return match ? match[1] : value;
}

function validateBriefing(input) {
  if (!isPlainObject(input) || !isPlainObject(input.sections)) return null;
  if (typeof input.updated_at !== "string" || Number.isNaN(Date.parse(input.updated_at))) return null;

  const sections = {};
  for (const { key } of SECTIONS) {
    const list = input.sections[key];
    if (list == null) {
      sections[key] = [];
      continue;
    }
    if (!Array.isArray(list)) return null;
    sections[key] = [];
    for (const story of list) {
      if (!isPlainObject(story) || typeof story.headline !== "string" || !story.headline.trim()) return null;
      if (!Array.isArray(story.body_paragraphs) || story.body_paragraphs.length < 1 || story.body_paragraphs.length > 3) return null;
      const paragraphs = story.body_paragraphs.map((p) => (typeof p === "string" ? p.trim() : "")).filter(Boolean);
      if (paragraphs.length !== story.body_paragraphs.length) return null;
      if (!Array.isArray(story.sources) || story.sources.length < 1 || story.sources.length > 2) return null;
      const sources = [];
      for (const source of story.sources) {
        if (!isPlainObject(source) || typeof source.label !== "string" || !source.label.trim() || !isHttpUrl(source.url)) return null;
        sources.push({ label: source.label.trim(), url: source.url.trim() });
      }
      const summary = typeof story.summary_first_sentence === "string" && story.summary_first_sentence.trim()
        ? story.summary_first_sentence.trim()
        : firstSentence(paragraphs[0]);
      sections[key].push({
        headline: story.headline.trim(),
        summary_first_sentence: summary,
        body_paragraphs: paragraphs,
        sources,
      });
    }
  }

  return { updated_at: input.updated_at, sections };
}

function formatUpdatedAtEastern(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(date);
}

function formatDatelineEastern(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function editionLabel(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Daily Briefing";
  const hour = Number(new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    hour: "numeric",
    hourCycle: "h23",
  }).format(date));
  return hour < 14 ? "Morning Edition" : "Evening Edition";
}

function setStatus(message, isError) {
  const el = document.getElementById("news-status");
  el.hidden = !message;
  el.textContent = message || "";
  el.classList.toggle("error", Boolean(isError));
}

function setBanner(message) {
  const el = document.getElementById("news-banner");
  el.hidden = !message;
  el.textContent = message || "";
}

function renderStory(story, index) {
  const article = document.createElement("article");
  article.className = "news-story";

  const heading = document.createElement("h3");
  heading.textContent = story.headline;
  article.appendChild(heading);

  const first = document.createElement("p");
  first.className = "news-first";
  first.textContent = story.summary_first_sentence;
  article.appendChild(first);

  const more = document.createElement("div");
  more.className = "news-more";
  more.id = `story-more-${index}`;
  more.hidden = true;

  story.body_paragraphs.forEach((paragraph) => {
    const p = document.createElement("p");
    p.textContent = paragraph;
    more.appendChild(p);
  });

  const sources = document.createElement("div");
  sources.className = "news-sources";
  story.sources.forEach((source) => {
    const a = document.createElement("a");
    a.href = source.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = source.label;
    sources.appendChild(a);
  });
  more.appendChild(sources);
  article.appendChild(more);

  const toggle = document.createElement("button");
  toggle.className = "news-toggle";
  toggle.type = "button";
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", more.id);
  toggle.textContent = "Read more";
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", open ? "false" : "true");
    more.hidden = open;
    first.hidden = !open;
    toggle.textContent = open ? "Read more" : "Show less";
  });
  article.appendChild(toggle);
  return article;
}

function renderIndex(visible) {
  const nav = document.getElementById("news-index");
  nav.replaceChildren();
  if (!visible.length) {
    nav.hidden = true;
    return;
  }
  const label = document.createElement("span");
  label.className = "inside-label";
  label.textContent = "Inside:";
  nav.appendChild(label);
  visible.forEach((section, index) => {
    if (index) {
      const sep = document.createElement("span");
      sep.className = "inside-sep";
      sep.textContent = "·";
      nav.appendChild(sep);
    }
    const a = document.createElement("a");
    a.href = `#section-${section.key}`;
    a.textContent = section.label;
    nav.appendChild(a);
  });
  nav.hidden = false;
}

function renderBriefing(briefing) {
  const root = document.getElementById("news-sections");
  root.replaceChildren();
  const visible = [];

  SECTIONS.forEach((section, sectionIndex) => {
    const stories = briefing.sections[section.key] || [];
    if (!stories.length) return;
    visible.push(section);

    const block = document.createElement("section");
    block.className = "news-section";
    block.id = `section-${section.key}`;

    const heading = document.createElement("h2");
    heading.className = "section-head";
    heading.textContent = section.label;
    block.appendChild(heading);

    const panel = document.createElement("div");
    panel.className = "news-panel";
    stories.forEach((story, index) => {
      panel.appendChild(renderStory(story, `${sectionIndex}-${index}`));
    });
    block.appendChild(panel);
    root.appendChild(block);
  });

  renderIndex(visible);

  const stamp = formatUpdatedAtEastern(briefing.updated_at);
  const dateline = formatDatelineEastern(briefing.updated_at);
  const dateEl = document.getElementById("news-dateline");
  const editionEl = document.getElementById("news-edition");
  if (dateEl) dateEl.textContent = dateline || "Edition date unavailable";
  if (editionEl) editionEl.textContent = editionLabel(briefing.updated_at);
  document.getElementById("news-updated").textContent = stamp
    ? `Last updated ${stamp}`
    : "Last updated time unavailable";
}

async function loadJSON(url) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`${url} ${res.status}`);
  return res.json();
}

async function loadSample() {
  const sample = validateBriefing(await loadJSON("/news/sample.json"));
  if (!sample) throw new Error("sample invalid");
  return sample;
}

async function boot() {
  try {
    const payload = await loadJSON("/api/news");
    if (payload && payload.ok && payload.empty) {
      const sample = await loadSample();
      renderBriefing(sample);
      setBanner("Showing a sample briefing until the first live update is published.");
      setStatus("");
      return;
    }
    if (payload && payload.ok && payload.briefing) {
      const briefing = validateBriefing(payload.briefing);
      if (!briefing) throw new Error("live briefing invalid");
      renderBriefing(briefing);
      setBanner("");
      setStatus("");
      return;
    }
    throw new Error("live payload invalid");
  } catch (liveError) {
    try {
      const sample = await loadSample();
      renderBriefing(sample);
      setBanner("Showing a sample briefing. The live update could not be loaded yet.");
      setStatus("");
    } catch {
      document.getElementById("news-updated").textContent = "No briefing is available yet.";
      const dateEl = document.getElementById("news-dateline");
      if (dateEl) dateEl.textContent = "Edition unavailable";
      setBanner("");
      setStatus("Today’s briefing isn’t up yet. Check back after the morning or evening update.", true);
    }
  }
}

boot();
