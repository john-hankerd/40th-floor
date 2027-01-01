// Shared validation for the daily news briefing JSON.
// Used by the Netlify read function, the publish script, and tests.

export const SECTION_KEYS = ["national", "business", "sports", "science_tech"];
export const REQUIRED_SECTION_KEYS = ["national", "sports", "science_tech"];
export const STORE_NAME = "news-briefing";
export const LATEST_KEY = "latest";
export const ARCHIVE_PREFIX = "archive/";
export const ARCHIVE_KEEP = 8;
export const SITE_DOMAIN = "40thfloor.com";
export const DEFAULT_SITE_ID = "d8a3dcb6-644f-4542-80a5-9db848d1d874";

const MAX_STORIES = 20;
const MAX_HEADLINE = 240;
const MAX_SENTENCE = 500;
const MAX_PARAGRAPH = 2000;
const MAX_LABEL = 80;

export function firstSentence(text) {
  const value = String(text || "").trim();
  if (!value) return "";
  const match = value.match(/^(.+?[.!?])(?:\s|$)/);
  return match ? match[1] : value;
}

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

function cleanText(value, max) {
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (!text || text.length > max) return null;
  return text;
}

function validateSource(source, path, errors) {
  if (!isPlainObject(source)) {
    errors.push(`${path} must be an object with label and url`);
    return null;
  }
  const label = cleanText(source.label, MAX_LABEL);
  const url = typeof source.url === "string" ? source.url.trim() : "";
  if (!label) errors.push(`${path}.label is required`);
  if (!isHttpUrl(url)) errors.push(`${path}.url must be an http(s) URL`);
  if (!label || !isHttpUrl(url)) return null;
  return { label, url };
}

function validateStory(story, path, errors) {
  if (!isPlainObject(story)) {
    errors.push(`${path} must be an object`);
    return null;
  }

  const headline = cleanText(story.headline, MAX_HEADLINE);
  if (!headline) errors.push(`${path}.headline is required`);

  const paragraphs = Array.isArray(story.body_paragraphs) ? story.body_paragraphs : null;
  if (!paragraphs || paragraphs.length < 1 || paragraphs.length > 3) {
    errors.push(`${path}.body_paragraphs must contain 1 to 3 paragraphs`);
  }
  const body = [];
  if (paragraphs) {
    paragraphs.forEach((paragraph, index) => {
      const text = cleanText(paragraph, MAX_PARAGRAPH);
      if (!text) errors.push(`${path}.body_paragraphs[${index}] must be a non-empty string`);
      else body.push(text);
    });
  }

  const sourcesIn = Array.isArray(story.sources) ? story.sources : null;
  if (!sourcesIn || sourcesIn.length < 1 || sourcesIn.length > 2) {
    errors.push(`${path}.sources must contain 1 or 2 links`);
  }
  const sources = [];
  if (sourcesIn) {
    sourcesIn.forEach((source, index) => {
      const cleaned = validateSource(source, `${path}.sources[${index}]`, errors);
      if (cleaned) sources.push(cleaned);
    });
  }

  let summary = null;
  if (story.summary_first_sentence != null && story.summary_first_sentence !== "") {
    summary = cleanText(story.summary_first_sentence, MAX_SENTENCE);
    if (!summary) errors.push(`${path}.summary_first_sentence must be a short non-empty string`);
  } else if (body[0]) {
    summary = firstSentence(body[0]);
  }

  if (!headline || body.length < 1 || sources.length < 1 || !summary) return null;
  return {
    headline,
    summary_first_sentence: summary,
    body_paragraphs: body,
    sources,
  };
}

export function validateBriefing(input) {
  const errors = [];
  if (!isPlainObject(input)) {
    return { ok: false, errors: ["Briefing must be a JSON object"] };
  }

  const updatedAt = typeof input.updated_at === "string" ? input.updated_at.trim() : "";
  if (!updatedAt || Number.isNaN(Date.parse(updatedAt))) {
    errors.push("updated_at must be an ISO-8601 timestamp");
  }

  if (!isPlainObject(input.sections)) {
    errors.push("sections must be an object with national, sports, and science_tech");
    return { ok: false, errors };
  }

  const sections = {};
  for (const key of SECTION_KEYS) {
    const list = input.sections[key];
    if (list == null) {
      if (REQUIRED_SECTION_KEYS.includes(key)) {
        errors.push(`sections.${key} must be an array`);
      }
      sections[key] = [];
      continue;
    }
    if (!Array.isArray(list)) {
      errors.push(`sections.${key} must be an array`);
      sections[key] = [];
      continue;
    }
    if (list.length > MAX_STORIES) {
      errors.push(`sections.${key} cannot have more than ${MAX_STORIES} stories`);
    }
    sections[key] = [];
    list.slice(0, MAX_STORIES).forEach((story, index) => {
      const cleaned = validateStory(story, `sections.${key}[${index}]`, errors);
      if (cleaned) sections[key].push(cleaned);
    });
  }

  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    briefing: {
      updated_at: new Date(updatedAt).toISOString(),
      sections,
    },
  };
}

export function formatUpdatedAtEastern(iso) {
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
