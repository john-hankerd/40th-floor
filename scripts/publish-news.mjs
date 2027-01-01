#!/usr/bin/env node
// Publish a news briefing JSON file to Netlify Blobs.
// Uses only Node built-ins so the twice-daily automation can run it with
// node + NETLIFY_AUTH_TOKEN and no npm install.
//
//   NETLIFY_AUTH_TOKEN=... node scripts/publish-news.mjs path/to/briefing.json
//
// Optional:
//   NETLIFY_SITE_ID=...          skip the site lookup
//   --site-id <uuid>             same as NETLIFY_SITE_ID
//
// Netlify Blobs writes with a personal access token go through the REST API:
//   PUT https://api.netlify.com/api/v1/blobs/{siteID}/site:{store}/{key}
//   Authorization: Bearer <PAT>
//   Accept: application/json;type=signed-url
// The API returns { url }, then the JSON body is PUT to that signed URL.

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  ARCHIVE_KEEP,
  ARCHIVE_PREFIX,
  DEFAULT_SITE_ID,
  LATEST_KEY,
  SITE_DOMAIN,
  STORE_NAME,
  validateBriefing,
} from "../news/schema.mjs";

const API = "https://api.netlify.com/api/v1";
const SIGNED_URL_ACCEPT = "application/json;type=signed-url";

function fail(message, extra) {
  console.error(`Publish failed: ${message}`);
  if (extra) console.error(extra);
  process.exit(1);
}

function parseArgs(argv) {
  const args = { file: null, siteId: process.env.NETLIFY_SITE_ID || "" };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--site-id") {
      args.siteId = argv[++i] || "";
    } else if (arg.startsWith("--site-id=")) {
      args.siteId = arg.slice("--site-id=".length);
    } else if (arg === "--help" || arg === "-h") {
      args.help = true;
    } else if (!args.file) {
      args.file = arg;
    } else {
      fail(`unexpected argument: ${arg}`);
    }
  }
  return args;
}

function encodeKey(key) {
  return key.split("/").map(encodeURIComponent).join("/");
}

function storePath(siteId, key) {
  const store = `site:${STORE_NAME}`;
  return key
    ? `${API}/blobs/${siteId}/${store}/${encodeKey(key)}`
    : `${API}/blobs/${siteId}/${store}`;
}

async function api(token, url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
  return res;
}

async function lookupSiteId(token) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await fetch(`${API}/sites/${SITE_DOMAIN}`, { headers });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`site lookup for ${SITE_DOMAIN} returned ${res.status}: ${body}`);
  }
  const site = await res.json();
  if (!site?.id) throw new Error(`site lookup for ${SITE_DOMAIN} did not return an id`);
  return site.id;
}

async function signedUrl(token, siteId, key, method) {
  const res = await api(token, storePath(siteId, key), {
    method,
    headers: { Accept: SIGNED_URL_ACCEPT },
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`${method} ${key} signed-url request returned ${res.status}: ${text}`);
  }
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`${method} ${key} signed-url response was not JSON`);
  }
  if (!data?.url) throw new Error(`${method} ${key} signed-url response missing url`);
  return data.url;
}

async function putJSON(token, siteId, key, value) {
  const url = await signedUrl(token, siteId, key, "PUT");
  const res = await fetch(url, {
    method: "PUT",
    headers: {
      "content-type": "application/json",
      "cache-control": "max-age=0, stale-while-revalidate=60",
    },
    body: JSON.stringify(value),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`PUT ${key} upload returned ${res.status}: ${text}`);
  }
}

async function getJSON(token, siteId, key) {
  const url = await signedUrl(token, siteId, key, "GET");
  const res = await fetch(url);
  if (res.status === 404) return null;
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`GET ${key} returned ${res.status}: ${text}`);
  }
  return res.json();
}

async function listKeys(token, siteId, prefix) {
  const keys = [];
  let cursor = "";
  for (;;) {
    const url = new URL(storePath(siteId));
    if (prefix) url.searchParams.set("prefix", prefix);
    if (cursor) url.searchParams.set("cursor", cursor);
    const res = await api(token, url);
    if (res.status === 404) return keys;
    const text = await res.text();
    if (!res.ok) throw new Error(`list ${prefix || ""} returned ${res.status}: ${text}`);
    const page = JSON.parse(text);
    for (const blob of page.blobs || []) {
      if (blob?.key) keys.push(blob.key);
    }
    if (!page.next_cursor) break;
    cursor = page.next_cursor;
  }
  return keys;
}

async function deleteKey(token, siteId, key) {
  const res = await api(token, storePath(siteId, key), { method: "DELETE" });
  if (![200, 204, 404].includes(res.status)) {
    const text = await res.text();
    throw new Error(`DELETE ${key} returned ${res.status}: ${text}`);
  }
}

function archiveKey(iso) {
  return `${ARCHIVE_PREFIX}${iso.replace(/[:.]/g, "-")}`;
}

async function pruneArchive(token, siteId) {
  const keys = (await listKeys(token, siteId, ARCHIVE_PREFIX)).sort().reverse();
  const extra = keys.slice(ARCHIVE_KEEP);
  for (const key of extra) await deleteKey(token, siteId, key);
  return { kept: Math.min(keys.length, ARCHIVE_KEEP), removed: extra.length };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.file) {
    console.log(`Usage: NETLIFY_AUTH_TOKEN=... node scripts/publish-news.mjs <briefing.json> [--site-id <uuid>]`);
    process.exit(args.help ? 0 : 1);
  }

  const token = process.env.NETLIFY_AUTH_TOKEN;
  if (!token) fail("NETLIFY_AUTH_TOKEN is not set");

  const filePath = resolve(args.file);
  let parsed;
  try {
    parsed = JSON.parse(await readFile(filePath, "utf8"));
  } catch (err) {
    fail(`could not read JSON from ${filePath}`, err.message);
  }

  const checked = validateBriefing(parsed);
  if (!checked.ok) fail("briefing JSON is invalid", checked.errors.join("\n"));

  let siteId = args.siteId.trim();
  if (!siteId) {
    try {
      siteId = await lookupSiteId(token);
    } catch (err) {
      console.error(`Site lookup failed (${err.message}); using default site id.`);
      siteId = DEFAULT_SITE_ID;
    }
  }

  const briefing = checked.briefing;
  await putJSON(token, siteId, LATEST_KEY, briefing);
  await putJSON(token, siteId, archiveKey(briefing.updated_at), briefing);
  const archive = await pruneArchive(token, siteId);

  const roundTrip = await getJSON(token, siteId, LATEST_KEY);
  const again = validateBriefing(roundTrip);
  if (!again.ok) fail("wrote the blob, but the read-back JSON did not validate", again.errors.join("\n"));

  console.log("Publish succeeded");
  console.log(`  site id:    ${siteId}`);
  console.log(`  store:      ${STORE_NAME}`);
  console.log(`  key:        ${LATEST_KEY}`);
  console.log(`  updated_at: ${briefing.updated_at}`);
  console.log(`  stories:    national ${briefing.sections.national.length}, business ${briefing.sections.business.length}, sports ${briefing.sections.sports.length}, science_tech ${briefing.sections.science_tech.length}`);
  if (briefing.market_movers) {
    console.log(`  movers:     ${briefing.market_movers.session_date}, ${briefing.market_movers.gainers.length} gainers, ${briefing.market_movers.losers.length} losers`);
  }
  console.log(`  archive:    kept ${archive.kept}, removed ${archive.removed}`);
}

main().catch((err) => fail(err.message));
