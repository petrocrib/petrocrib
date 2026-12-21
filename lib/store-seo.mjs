export const SITE_URL = "https://www.petrocrib.in";
const BRAND = "Petrocrib";
const CATALOG_URL = "https://petrocrib-admin.vercel.app/api/store/products";

export async function loadCatalog() {
  const response = await fetch(CATALOG_URL, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error("Public catalog request failed");
  const { products } = await response.json();
  if (!Array.isArray(products)) throw new Error("Invalid public catalog");
  return products;
}

export function productUrl(handle) {
  return `${SITE_URL}/product.html?handle=${encodeURIComponent(handle)}`;
}

function variantUrl(handle, type, color, size) {
  const params = new URLSearchParams({ type, color, size });
  return `${productUrl(handle)}&${params}`;
}

function variantImage(handle, type, color, product) {
  if (!["black", "white"].includes(color)) return null;
  if (handle === "certified-gadi") {
    const fit = ({ "Regular Tee": "regular", "Oversized Tee": "oversized", Hoodie: "hoodie" })[type];
    return fit ? productImages(product).find(src => new URL(src).pathname.endsWith(`/${fit}-${color}.webp`)) || null : null;
  }
  if (handle === "thendi") return `${SITE_URL}/assets/img/thendi/${color}.webp`;
  if (handle !== "blue-tick") return null;
  if (type === "Hoodie") return `${SITE_URL}/assets/img/blue-tick/hoodie-duo.webp`;
  if (type === "Regular Tee" || type === "Oversized Tee") {
    const fit = type === "Regular Tee" ? "regular" : "oversized";
    return `${SITE_URL}/assets/img/blue-tick/${fit}-${color}.webp`;
  }
  return null;
}

function productImages(product) {
  return (product.images || []).flatMap((image) => {
    try {
      const url = new URL(image, SITE_URL);
      return url.protocol === "https:" && !url.username && !url.password ? [url.href] : [];
    } catch {
      return [];
    }
  });
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function stripHtml(html) {
  return String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : "";
}

function normalizeTypeCode(type) {
  const t = type.toLowerCase();
  if (t.includes("oversized")) return "OVS";
  if (t.includes("hoodie")) return "HD";
  return "REG";
}

function getWeightGrams(type) {
  const t = type.toLowerCase();
  if (t.includes("oversized")) return "500 g";
  if (t.includes("hoodie")) return "700 g";
  return "400 g";
}

export function shoppingFeed(products) {
  const xmlItems = [];

  for (const product of products) {
    const cleanDescription =
      stripHtml(product.body) ||
      `${product.title} - Official Petrocrib 100% Cotton Malayalam Pop-Culture Apparel.`;
    const mainImage = productImages(product)[0];
    const additionalImages = productImages(product).slice(1, 10);

    for (const type of product.types || []) {
      const price = product.typePrices?.[type] ?? product.minPrice;
      if (!Number.isFinite(Number(price)) || Number(price) <= 0 || !mainImage) continue;

      const isHoodie = type.toLowerCase().includes("hoodie");
      const googleCategory = isHoodie
        ? "Apparel & Accessories > Clothing > Outerwear > Coats & Jackets"
        : "Apparel & Accessories > Clothing > Shirts & Tops";

      const shippingWeight = getWeightGrams(type);
      const groupId = `${product.handle}-${normalizeTypeCode(type)}`.toUpperCase();

      for (const color of product.colors || []) {
        const colorLabel = capitalize(color);

        for (const size of product.sizes || []) {
          const sku = `${groupId}-${color.slice(0, 3).toUpperCase()}-${size.toUpperCase()}`;
          const variantTitle = `${product.title} - ${type} (${colorLabel}, ${size})`;
          const productUrl = variantUrl(product.handle, type, color, size);

          const extraImgTags = additionalImages
            .map((img) => `      <g:additional_image_link>${escapeXml(img)}</g:additional_image_link>`)
            .join("\n");

          xmlItems.push(`    <item>
        <g:id>${escapeXml(sku)}</g:id>
        <g:item_group_id>${escapeXml(groupId)}</g:item_group_id>
        <title>${escapeXml(variantTitle)}</title>
        <description>${escapeXml(cleanDescription.slice(0, 4900))}</description>
        <link>${escapeXml(productUrl)}</link>
        <g:image_link>${escapeXml(variantImage(product.handle, type, color, product) || mainImage)}</g:image_link>
  ${extraImgTags}
        <g:availability>in_stock</g:availability>
        <g:price>${Number(price).toFixed(2)} INR</g:price>
        <g:shipping_weight>${escapeXml(shippingWeight)}</g:shipping_weight>
        <g:brand>${escapeXml(BRAND)}</g:brand>
        <g:condition>new</g:condition>
        <g:identifier_exists>false</g:identifier_exists>
        <g:google_product_category>${escapeXml(googleCategory)}</g:google_product_category>
        <g:color>${escapeXml(colorLabel)}</g:color>
        <g:size>${escapeXml(size.toUpperCase())}</g:size>
        <g:gender>unisex</g:gender>
        <g:age_group>adult</g:age_group>
      </item>`);
        }
      }
    }
  }

  const feedXml = `<?xml version="1.0" encoding="UTF-8"?>
  <rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
    <channel>
      <title>Petrocrib Storefront</title>
      <link>${SITE_URL}</link>
      <description>Official Petrocrib Product Feed</description>
  ${xmlItems.join("\n")}
    </channel>
  </rss>
  `;

  return feedXml;
}

export function sitemap(products) {
  const urls = [`${SITE_URL}/`, `${SITE_URL}/contact.html`, `${SITE_URL}/policies.html`];
  urls.push(...products.map(({ handle }) => productUrl(handle)));
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...new Set(urls)].map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`).join("\n")}
</urlset>`;
}

export function homePage(template, products) {
  const preferred = ["certified-gadi", "ezhutachan", "absolute-ezhutachan", "blue-tick", "thendi", "better-call-thekumootil", "sagar-alias-jacky", "thakida-thakida-christy-regular-tee"];
  const live = new Map(products.map((p) => [p.handle, p]));
  const ordered = [...new Set([...preferred, ...live.keys()])].filter(h => h !== "absolute-ezhutachan-orange" || !live.has("absolute-ezhutachan")).map(h => live.get(h)).filter(Boolean);
  const localImage = (src) => src.startsWith(SITE_URL + "/assets/") ? src.slice(SITE_URL.length) : src;
  // Keep the already-rendered cards; the client only needs URLs for optional swipes.
  const gallery = Object.fromEntries(ordered.map(product => [
    product.handle,
    [...productImages(product), ...(product.handle === "absolute-ezhutachan" && live.has("absolute-ezhutachan-orange")
      ? productImages(live.get("absolute-ezhutachan-orange")) : [])].map(localImage),
  ]));
  const cards = ordered.map((product, index) => {
    const images = productImages(product);
    const isGedi = product.handle === "certified-gadi";
    const gediCover = isGedi && variantImage(product.handle, "Oversized Tee", "black", product);
    const image = gediCover || (product.handle === "thendi" ? `${SITE_URL}/assets/img/thendi/white.webp`
      : (product.handle === "absolute-ezhutachan" && images.find(src => /absolute-ezhutachan-(?:kerala-mockup|white-tee-mockup)/i.test(src))) || images[0]);
    const thumbnail = image ? `<img loading="${index < 2 ? "eager" : "lazy"}" width="540" height="574" decoding="async" src="${escapeXml(localImage(image))}" alt="${escapeXml(product.title)}">` : "";
    return `<a class="card" data-handle="${escapeXml(product.handle)}" href="/product.html?handle=${encodeURIComponent(product.handle)}">
      ${thumbnail}<span class="card-label"><span class="card-title">${escapeXml(product.title)}</span><span class="card-price">${isGedi ? "From " : ""}₹${Number(product.minPrice).toLocaleString("en-IN")}</span></span>
    </a>`;
  }).join("");
  const data = JSON.stringify(gallery).replace(/</g, "\\u003c");
  return template.replace('<div class="grid" id="grid"></div>', () =>
    `<div class="grid" id="grid">${cards || '<div class="empty">No designs are live right now. Check back soon.</div>'}</div><script type="application/json" id="home-gallery-data">${data}</script>`);
}

const PRODUCT_SEARCH_COPY = {
  thendi: {
    title: "Thendi Malayalam Meme T-Shirt",
    description: "Shop the Thendi Malayalam meme T-shirt in black or white. Pick a regular tee, oversized tee or hoodie from Petrocrib, with delivery across India.",
  },
  "blue-tick": {
    title: "Blue Tick Premalu-Inspired T-Shirt",
    description: "Shop Petrocrib’s Blue Tick design inspired by Premalu. Available in black and white as a regular tee, oversized tee or hoodie.",
  },
  "better-call-thekumootil": {
    title: "Better Call Thekumootil Malayalam Meme T-Shirt",
    description: "Shop Petrocrib’s Better Call Thekumootil design, a Malayalam pop-culture crossover. Choose from regular, oversized and hoodie fits.",
  },
  chitram: {
    title: "Chitram Malayalam Cinema T-Shirt",
    description: "Shop Petrocrib’s Chitram design inspired by the Malayalam film. Available in regular, oversized and hoodie fits, with delivery across India.",
  },
};

const RELATED_GROUPS = [
  ["thendi", "blue-tick", "ezhutachan", "absolute-ezhutachan"],
  ["chitram", "sagar-alias-jacky", "patelar", "vadakkan-veetil-kochukunj"],
  ["better-call-thekumootil", "thakida-thakida-christy-regular-tee", "shaji-paapan", "trust-me-bruv"],
];

function relatedDesigns(product, products) {
  const handle = product.handle === "absolute-ezhutachan-orange" ? "absolute-ezhutachan" : product.handle;
  const preferred = RELATED_GROUPS.find((group) => group.includes(handle)) || [];
  const live = new Map(products.map((item) => [item.handle, item]));
  const handles = [...new Set([...preferred, ...live.keys()])];
  const cards = handles.filter((key) => key !== handle && key !== "absolute-ezhutachan-orange")
    .map((key) => live.get(key)).filter(Boolean).slice(0, 4)
    .map((item) => {
      const image = productImages(item)[0];
      const photo = image ? `<img loading="lazy" decoding="async" src="${escapeXml(image)}" alt="">` : "";
      return `<a class="related-card" href="/product.html?handle=${encodeURIComponent(item.handle)}">
        <div class="related-photo">${photo}</div><strong>${escapeXml(item.title)}</strong>
      </a>`;
    }).join("");
  return cards ? `<section class="related-designs" aria-labelledby="related-heading">
    <h2 id="related-heading" class="section-title">Related Designs</h2><div class="related-grid">${cards}</div>
  </section>` : "";
}

export function productPage(template, product, search, products = [product]) {
  const searchCopy = PRODUCT_SEARCH_COPY[product.handle];
  const title = `${searchCopy?.title || `${product.title} – Malayalam Meme Apparel`} | Petrocrib`;
  const description = stripHtml(product.body) || `Shop ${product.title} from Petrocrib’s Malayalam meme apparel collection.`;
  const summary = searchCopy?.description || (description.length > 160 ? `${description.slice(0, 157).replace(/\s+\S*$/, "")}…` : description);
  const canonical = productUrl(product.handle);
  const isGedi = product.handle === "certified-gadi";
  const defaultType = isGedi && product.types.includes("Oversized Tee") ? "Oversized Tee" : product.types[0];
  const type = product.types.includes(search.get("type")) ? search.get("type") : defaultType;
  const color = product.colors.includes(search.get("color")) ? search.get("color")
    : isGedi && product.colors.includes("black") ? "black"
    : product.handle === "thendi" && product.colors.includes("white") ? "white" : product.colors[0];
  const images = [...new Set([variantImage(product.handle, type, color, product), ...productImages(product)].filter(Boolean))];
  const price = Number(product.typePrices[type]);
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description,
    image: images,
    url: canonical,
    brand: { "@type": "Brand", name: BRAND },
  };
  if (images.length && Number.isFinite(price) && price > 0) {
    schema.offers = { "@type": "Offer", url: canonical, price, priceCurrency: "INR", availability: "https://schema.org/InStock", itemCondition: "https://schema.org/NewCondition" };
  }
  const jsonLd = JSON.stringify(schema).replace(/</g, "\\u003c");
  const head = `<title>${escapeXml(title)}</title>
<meta name="description" content="${escapeXml(summary)}">
<link rel="canonical" href="${escapeXml(canonical)}">
<meta property="og:type" content="product">
<meta property="og:title" content="${escapeXml(title)}">
<meta property="og:description" content="${escapeXml(summary)}">
<meta property="og:url" content="${escapeXml(canonical)}">
${images.length ? `<meta property="og:image" content="${escapeXml(images[0])}">` : ""}
<script type="application/ld+json">${jsonLd}</script>`;
  const mockup = (product.handle === "certified-gadi" || product.handle === "blue-tick" || (product.handle === "thendi" && color === "white"))
    && variantImage(product.handle, type, color, product);
  const mainSource = mockup ? mockup.replace(SITE_URL, "") : productImages(product)[0];
  const mainAlt = mockup && product.handle === "certified-gadi" ? `${capitalize(color)} ${product.title} ${type.toLowerCase()} mockup`
    : mockup && product.handle === "thendi" ? "White Thendi tee worn beside a wall"
    : mockup && type === "Hoodie" ? "Black and white Blue Tick hoodies in Munnar"
    : mockup ? `${color === "white" ? "White" : "Black"} Blue Tick ${type.toLowerCase()} worn outdoors`
    : `${product.title} apparel design, primary product photo`;
  const initial = `<div class="gallery">${mainSource ? `<div class="main"><img src="${escapeXml(mainSource)}" alt="${escapeXml(mainAlt)}" fetchpriority="high" ${mockup ? `width="${product.handle === "certified-gadi" ? 700 : product.handle === "blue-tick" ? 960 : 1122}" height="${product.handle === "certified-gadi" ? 1120 : product.handle === "blue-tick" ? 1200 : 1402}" class="mockup"` : ""}></div>` : ""}</div>
<div class="pinfo"><h1>${escapeXml(product.title)}</h1>${price > 0 ? `<div class="price">₹${price}</div>` : ""}
<p>${escapeXml(summary)}</p></div>`;
  const pageProducts = [product];
  if (["absolute-ezhutachan", "absolute-ezhutachan-orange"].includes(product.handle)) {
    const counterpart = products.find((item) => item.handle !== product.handle
      && ["absolute-ezhutachan", "absolute-ezhutachan-orange"].includes(item.handle));
    if (counterpart) pageProducts.push(counterpart);
  }
  const data = JSON.stringify(pageProducts).replace(/</g, "\\u003c");
  return template.replace("<title>PETROCRIB</title>", () => head)
    .replace(/(<div class="product-layout" id="product">)[\s\S]*?(?=<\/div><!-- related-designs -->)/, (_, open) => open + initial)
    .replace("<!-- related-designs -->", () => relatedDesigns(product, products))
    .replace("</main>", () => `</main><script type="application/json" id="product-data">${data}</script>`);
}
