// Serves the latest daily news briefing for /news.
// The twice-daily automation writes the JSON to Netlify Blobs; this function
// only reads it. No rebuild is required when a new briefing is published.
//
//   GET /api/news
//     -> { ok: true, empty: false, source: "live", briefing }
//     -> { ok: true, empty: true }   when nothing has been published yet

import { getStore } from "@netlify/blobs";
import { LATEST_KEY, STORE_NAME, validateBriefing } from "./news-schema.mjs";

export const config = { path: "/api/news" };

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=30, stale-while-revalidate=60",
    },
  });

export default async (req) => {
  if (req.method !== "GET") return json({ ok: false, error: "method" }, 405);

  try {
    const store = getStore({ name: STORE_NAME, consistency: "strong" });
    const raw = await store.get(LATEST_KEY, { type: "json" });
    if (raw == null) return json({ ok: true, empty: true });

    const checked = validateBriefing(raw);
    if (!checked.ok) {
      console.error("news briefing failed validation", checked.errors);
      return json({ ok: false, error: "invalid" }, 500);
    }

    return json({ ok: true, empty: false, source: "live", briefing: checked.briefing });
  } catch (err) {
    console.error("news read failed", err);
    return json({ ok: false, error: "server" }, 500);
  }
};
