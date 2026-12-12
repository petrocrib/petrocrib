/* PETROCRIB cart image resolver — use the live trusted product catalogue for thumbnails. */
(function () {
  let cataloguePromise = null;

  function trusted(src) {
    try {
      const u = new URL(String(src || ""), location.origin);
      const host = u.hostname.toLowerCase();
      if (u.origin === location.origin && u.pathname.startsWith("/assets/")) return u.href;
      if (u.protocol !== "https:" || u.username || u.password) return "";
      if (host === "cdn.shopify.com" || host === "petrocrib.in" || host === "www.petrocrib.in" || host.endsWith(".public.blob.vercel-storage.com")) return u.href;
    } catch (e) {}
    return "";
  }

  async function catalogue() {
    if (cataloguePromise) return cataloguePromise;
    cataloguePromise = (async () => {
      try {
        const response = await fetch("/catalog.json");
        if (response.ok) {
          const { products } = await response.json();
          if (Array.isArray(products)) return products;
        }
      } catch {}
      try {
        const base = (typeof STORE_CONFIG !== "undefined" && STORE_CONFIG.BACKEND_URL) ? STORE_CONFIG.BACKEND_URL.replace(/\/$/, "") : "";
        if (base) {
          const r = await fetch(base + "/api/store/products", { cache: "no-store" });
          if (r.ok) {
            const data = await r.json();
            if (Array.isArray(data.products)) return data.products;
          }
        }
      } catch (e) {}
      return typeof PRODUCTS !== "undefined" && Array.isArray(PRODUCTS) ? PRODUCTS : [];
    })();
    return cataloguePromise;
  }

  function handleForRow(row) {
    const link = row.querySelector(".cp-thumb");
    const href = link ? (link.getAttribute("href") || "") : "";
    const match = href.match(/[?&]handle=([^&]+)/);
    return match ? decodeURIComponent(match[1]) : "";
  }

  async function recoverImage(img) {
    if (img.dataset.recovering || img.dataset.placeholder) return;
    img.dataset.recovering = "true";
    const row = img.closest(".cp-item");
    const products = await catalogue();
    if (!row || !img.isConnected) return;
    const handle = handleForRow(row);
    const title = img.alt.trim().toLowerCase();
    const product = products.find((p) => p.handle === handle)
      || products.find((p) => String(p.title || "").trim().toLowerCase() === title);
    const tried = new Set([img.src]);
    for (const source of product?.images || []) {
      const src = trusted(source);
      if (!src || tried.has(src)) continue;
      tried.add(src);
      img.src = src;
      try {
        await img.decode();
        delete img.dataset.recovering;
        return;
      } catch {}
      if (!img.isConnected) return;
    }
    img.dataset.placeholder = "true";
    img.src = "/assets/img/favicon.png";
    img.alt = `${img.alt} — image unavailable`;
    delete img.dataset.recovering;
  }

  const items = document.getElementById("cpItems");
  if (!items) return;
  items.addEventListener("error", (event) => {
    if (event.target.matches(".cp-thumb img")) recoverImage(event.target);
  }, true);
  function checkForMissingImages() {
    for (const img of items.querySelectorAll(".cp-thumb img")) {
      if (!img.getAttribute("src") || (img.complete && !img.naturalWidth)) recoverImage(img);
    }
  }
  new MutationObserver(checkForMissingImages).observe(items, { childList: true, subtree: true });
  checkForMissingImages();
})();
