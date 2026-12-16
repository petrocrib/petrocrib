import { readFile } from "node:fs/promises";
import { homePage, loadCatalog, productPage, shoppingFeed, sitemap } from "../lib/store-seo.mjs";

const fixture = {"handle":"certified-gadi","title":"Certified Gadi","body":"<p>For the ones who know the elephant lineup better than the match lineup. Certified Gadi puts a comic-panel Pooram elephant and its golden nettipattam front and centre.</p><p>Available in black and white as a regular tee, oversized tee or hoodie.</p><p><small>Garment images are product mockups.</small></p>","images":["https://www.petrocrib.in/assets/img/certified-gadi/regular-black.webp","https://www.petrocrib.in/assets/img/certified-gadi/regular-white.webp","https://www.petrocrib.in/assets/img/certified-gadi/oversized-black.webp","https://www.petrocrib.in/assets/img/certified-gadi/oversized-white.webp","https://www.petrocrib.in/assets/img/certified-gadi/hoodie-black.webp","https://www.petrocrib.in/assets/img/certified-gadi/hoodie-white.webp"],"types":["Regular Tee","Oversized Tee","Hoodie"],"typePrices":{"Regular Tee":500,"Oversized Tee":800,"Hoodie":1000},"colors":["black","white"],"sizes":["S","M","L","XL","2XL"],"minPrice":500,"maxPrice":1000};
async function loadPreviewCatalog(req) {
  const host = String(req.headers.host || "");
  const origin = /^petrocrib-[a-z0-9-]+\.vercel\.app$/.test(host) ? `https://${host}` : "";
  const existing = await loadCatalog();
  if (process.env.VERCEL_ENV !== "preview" || !origin || existing.some(p => p.handle === fixture.handle)) return existing;
  return [{...fixture,images:fixture.images.map(src=>src.replace("https://www.petrocrib.in",origin))},...existing];
}

export default async function handler(req, res) {
  const search = new URL(req.url, "https://www.petrocrib.in").searchParams;
  const view = search.get("view");
  res.setHeader("Cache-Control", "no-cache");
  if (process.env.VERCEL_ENV === "preview") res.setHeader("X-Robots-Tag", "noindex");
  if (!["home", "feed", "sitemap", "product", "catalog"].includes(view)) {
    return res.status(404).send("Not found");
  }
  if (view === "home") {
    const template = await readFile(new URL("../index.html", import.meta.url), "utf8");
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    try {
      const products = await loadPreviewCatalog(req);
      res.setHeader("Vercel-CDN-Cache-Control", "public, s-maxage=60, stale-while-revalidate=120, stale-if-error=600");
      return res.status(200).send(homePage(template, products));
    } catch (error) {
      console.error("Homepage catalog unavailable:", error.message);
      return res.status(200).send(template);
    }
  }
  try {
    const products = await loadPreviewCatalog(req);
    let content;
    if (view === "product") {
      const product = products.find(({ handle }) => handle === search.get("handle"));
      if (!product) return res.status(404).send("Product unavailable. Browse all designs at https://www.petrocrib.in/.");
      const template = await readFile(new URL("../product.html", import.meta.url), "utf8");
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      content = productPage(template, product, search, products);
    } else if (view === "catalog") {
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      content = JSON.stringify({ products });
    } else {
      res.setHeader("Content-Type", "application/xml; charset=utf-8");
      content = view === "feed" ? shoppingFeed(products) : sitemap(products);
    }
    res.setHeader("Vercel-CDN-Cache-Control", "public, s-maxage=60, stale-while-revalidate=120, stale-if-error=600");
    return res.status(200).send(content);
  } catch (error) {
    console.error("Storefront SEO route failed:", error.message);
    res.setHeader("Retry-After", "60");
    return res.status(503).send("Catalog temporarily unavailable");
  }
}
