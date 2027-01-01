# Daily Briefing

Ad-free news reader at [https://40thfloor.com/news/](https://40thfloor.com/news/). `/news` redirects there.

The page reads the latest briefing at runtime from Netlify Blobs through `GET /api/news`. Publishing a new briefing does **not** require a git commit, rebuild, or deploy.

## Publish command

The twice-daily automation (about 6 AM and 8 PM Eastern) should run this on a Linux machine with Node:

```bash
NETLIFY_AUTH_TOKEN="$NETLIFY_AUTH_TOKEN" node scripts/publish-news.mjs /path/to/briefing.json
```

From the repo root, after writing a JSON file:

```bash
NETLIFY_AUTH_TOKEN=... node scripts/publish-news.mjs news/sample.json
```

Environment variables:

| Variable | Required | Purpose |
| --- | --- | --- |
| `NETLIFY_AUTH_TOKEN` | yes | Netlify personal access token for John’s account |
| `NETLIFY_SITE_ID` | no | Site / Project ID. If omitted, the script looks up `40thfloor.com` and falls back to the id below |

Optional flag: `--site-id d8a3dcb6-644f-4542-80a5-9db848d1d874`

The script uses only Node built-ins (`fetch`, `fs`). It does not need `npm install`, `curl`, or the Netlify CLI.

On success it prints `Publish succeeded` plus the site id, store, key, and story counts. On failure it prints `Publish failed: ...` and exits non-zero.

## Site, store, and key

| Item | Value |
| --- | --- |
| Site | `40thfloor.com` (Netlify project `40th-floor`) |
| Site ID / Project ID | `d8a3dcb6-644f-4542-80a5-9db848d1d874` |
| Blob store | `news-briefing` |
| Latest key | `latest` |
| Archive keys | `archive/<updated_at with : and . replaced by ->` (last 8 kept) |
| Read URL | `https://40thfloor.com/api/news` |

Find the Project ID in Netlify: Project configuration → General → Project information → Project ID.

## How writes work with a personal access token

Netlify’s `@netlify/blobs` client writes with a personal access token through the REST API. The publish script uses that same flow:

1. `PUT https://api.netlify.com/api/v1/blobs/{siteID}/site:news-briefing/latest`
2. Headers: `Authorization: Bearer $NETLIFY_AUTH_TOKEN` and `Accept: application/json;type=signed-url`
3. The API returns `{ "url": "<signed upload URL>" }`
4. `PUT` the JSON body to that signed URL with `Content-Type: application/json`

The blobs endpoint requires the UUID site id. Passing `40thfloor.com` as the site id returns `invalid site ID`. The script looks up the UUID from `GET https://api.netlify.com/api/v1/sites/40thfloor.com`.

A personal access token is created in Netlify under Applications → Personal access tokens. The token must belong to an account that can access the `40th-floor` project.

## JSON schema

```json
{
  "updated_at": "2026-12-31T11:00:00-05:00",
  "sections": {
    "national": [
      {
        "headline": "California storm postpones Rose Parade",
        "summary_first_sentence": "A winter storm caused flooding and evacuations in parts of California, with Marin County hit especially hard.",
        "body_paragraphs": [
          "First paragraph, including the opening sentence.",
          "Second short paragraph."
        ],
        "sources": [
          { "label": "NPR", "url": "https://www.npr.org/..." },
          { "label": "Fox News", "url": "https://www.foxnews.com/..." }
        ]
      }
    ],
    "business": [],
    "sports": [],
    "science_tech": []
  },
  "market_movers": {
    "session_date": "2026-12-31",
    "note": "Optional note, e.g. market closed for holiday",
    "gainers": [
      { "symbol": "SMPL", "company": "Sample Copper Co.", "change_pct": 4.8, "price": 42.15, "reason": "One short line." }
    ],
    "losers": [
      { "symbol": "DEMO", "company": "Demo Motors", "change_pct": -3.6, "price": 27.9, "reason": "One short line." }
    ]
  }
}
```

Rules:

- `updated_at` is an ISO-8601 timestamp. The page displays it in Eastern Time.
- `sections.national`, `sections.sports`, and `sections.science_tech` are required arrays (they may be empty).
- `sections.business` is optional. Older briefings without it still publish and render.
- `market_movers` is an optional top-level object. If it is missing, the reader skips the Market Movers box.
- `market_movers.session_date` is `YYYY-MM-DD`. `note` is optional. `gainers` and `losers` are arrays of `{ symbol, company, change_pct, price?, reason }`. The page shows up to 5 of each.
- Each story needs `headline`, 1–3 `body_paragraphs`, and 1–2 `sources` with `label` and an `http`/`https` `url`.
- `summary_first_sentence` is optional. If omitted, the reader uses the first sentence of the first body paragraph.
- Science & Tech is for AI, science, medicine, space, and biology.

`news/sample.json` is the Dec 31, 2026 National seed plus clearly labeled Business, Sports, and Science & Tech placeholders. The page uses that file for preview when no live blob exists yet.

## Reader behavior

- `/news` and `/news/` show a newspaper masthead, an Eastern Time dateline, and one continuous page.
- Sections appear in this order: National, Business, Sports, Science & Technology.
- Empty or missing sections are skipped. Jump links under the masthead point to the sections that have stories.
- The Business section can include a Market Movers table labeled with the trading session date.
- Each story shows a bold headline and the first sentence.
- **Read more** expands the full 1–3 paragraphs and source links in place. Source links open in a new tab.
- If no live briefing exists, the page shows the sample and says so.
- If both the live briefing and the sample fail, the page shows a friendly empty-state message.
