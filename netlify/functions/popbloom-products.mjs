// Live products for the Pop & Bloom game at /popbloom/.
// Reads the public product list from the Wooden Crate Shopify store, so the
// game's featured products always show the current name, price and photo.
//
//   GET /.netlify/functions/popbloom-products?list=1
//       -> { ok, products: [{ handle, title, price, image, available }] }
//   GET /.netlify/functions/popbloom-products?photo=<handle>
//       -> that product's first photo, served from 40thfloor.com so the game
//          can paint it onto the 3D counter (browsers block outside pictures there).
//
// It only ever fetches the store's own product list and the store's own photos.

const STORE = "https://woodencratepopcorn.com";
const CACHE_MS = 10 * 60 * 1000;
let cache = { at: 0, list: null };

const json = (body, status = 200, cache = "no-store") =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": cache },
  });

async function products() {
  if (cache.list && Date.now() - cache.at < CACHE_MS) return cache.list;
  const r = await fetch(`${STORE}/products.json?limit=250`, {
    headers: { "User-Agent": "40thfloor-popbloom" },
  });
  if (!r.ok) throw new Error(`store ${r.status}`);
  const d = await r.json();
  const list = (d.products || []).map((p) => ({
    handle: p.handle,
    title: p.title,
    price: p.variants?.[0]?.price ?? null,
    image: p.images?.[0]?.src ?? null,
    available: Array.isArray(p.variants) ? p.variants.some((v) => v.available) : true,
  }));
  cache = { at: Date.now(), list };
  return list;
}

export function storePhotoURL(src) {
  let u;
  try { u = new URL(src, STORE); } catch { return null; }
  const host = u.hostname;
  const ok = host === "cdn.shopify.com" || host === "woodencratepopcorn.com" || host === "www.woodencratepopcorn.com";
  if (!ok || u.protocol !== "https:") return null;
  u.searchParams.set("width", "512");
  return u.toString();
}

export default async (req) => {
  const url = new URL(req.url);
  try {
    const handle = url.searchParams.get("photo");
    if (handle) {
      if (!/^[a-z0-9-]{1,120}$/.test(handle)) return new Response("bad request", { status: 400 });
      const p = (await products()).find((x) => x.handle === handle);
      const src = p?.image ? storePhotoURL(p.image) : null;
      if (!src) return new Response("not found", { status: 404 });
      const r = await fetch(src);
      if (!r.ok) return new Response("photo unavailable", { status: 502 });
      const type = r.headers.get("content-type") || "image/jpeg";
      if (!type.startsWith("image/")) return new Response("not an image", { status: 502 });
      return new Response(await r.arrayBuffer(), {
        headers: { "Content-Type": type, "Cache-Control": "public, max-age=86400" },
      });
    }
    return json({ ok: true, products: await products() }, 200, "public, max-age=600");
  } catch (e) {
    return json({ ok: false, error: "store unavailable" }, 502);
  }
};
