/* PETROCRIB store engine — database catalogue with static fallback */

const money = (n) => "₹" + Number(n).toLocaleString("en-IN");
let productsPromise = null;
const ABSOLUTE = "absolute-ezhutachan", ORANGE_EDITION = "absolute-ezhutachan-orange";
const CERTIFIED_GADI = "certified-gadi";
function absoluteWhitePhoto(p) {
  return (p.images || []).find((src) => /absolute-ezhutachan-(?:kerala-mockup|white-tee-mockup)/i.test(src));
}

async function loadProducts() {
  if (productsPromise) return productsPromise;
  productsPromise = (async () => {
    try {
      const response = await fetch("/catalog.json");
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data.products)) return data.products;
      }
    } catch (error) {}
    try {
      const base = (typeof STORE_CONFIG !== "undefined" && STORE_CONFIG.BACKEND_URL) ? STORE_CONFIG.BACKEND_URL.replace(/\/$/, "") : "";
      if (base) {
        const res = await fetch(base + "/api/store/products", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.products) && data.products.length) return data.products;
        }
      }
    } catch (e) {}
    if (typeof PRODUCTS !== "undefined" && Array.isArray(PRODUCTS)) return PRODUCTS;
    const res = await fetch("products.json", { cache: "no-store" });
    return res.json();
  })();
  return productsPromise;
}

function chitramImage(value) {
  if (!value) return "";
  try {
    const url = new URL(value, location.origin);
    if (url.origin === location.origin && url.pathname.startsWith("/assets/")) return url.pathname + url.search;
    return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
  } catch { return ""; }
}
function gridGalleryPhotos(handle, images) {
  return [
    ...(handle === "thendi" ? [THENDI_GALLERY.black.src, THENDI_GALLERY.duo.src] : []),
    ...(handle === "blue-tick" ? BLUE_TICK_PHOTOS.map(photo => photo.src) : []),
    ...images,
  ].map(chitramImage).filter(Boolean);
}
async function renderGrid() {
  const grid = document.getElementById("grid");
  if (!grid) return;
  const embedded = document.getElementById("home-gallery-data");
  if (embedded) {
    try {
      const gallery = Object.fromEntries(Object.entries(JSON.parse(embedded.textContent))
        .map(([handle, images]) => [handle, gridGalleryPhotos(handle, images)]));
      window.initChitramCards?.(grid, gallery);
      return;
    } catch {
      // Fall back to the public catalog if a response lacks usable gallery data.
    }
  }
  let products;
  try { products = await loadProducts(); } catch { return; }
  const track = document.getElementById("marqueeTrack");
  if (track) {
    const phrases = ["WEAR THE DIALOGUE", "MEME MERCH", "PETROCRIB"];
    const seq = phrases.map((ph) => `<span>${ph}</span><i>•</i>`).join("").repeat(4);
    track.innerHTML = `<em>${seq}</em><em>${seq}</em>`;
  }
  if (!products.length) {
    grid.innerHTML = `<div class="empty">No designs are live right now. Check back soon.</div>`;
    return;
  }
  const featured = [CERTIFIED_GADI, "ezhutachan", "absolute-ezhutachan", "blue-tick", "thendi", "better-call-thekumootil", "sagar-alias-jacky", "thakida-thakida-christy-regular-tee"].map((handle) => products.find((p) => p.handle === handle)).filter(Boolean);
  const shopProducts = [...featured, ...products.filter((p) => !featured.includes(p) && (p.handle !== ORANGE_EDITION || !products.some((x) => x.handle === ABSOLUTE)))];
  const galleryPhotos = Object.create(null);
  grid.innerHTML = shopProducts.map((p, index) => {
    const isGedi = p.handle === CERTIFIED_GADI;
    const images = p.images || [];
    const gediCover = isGedi && images.find(src => /\/oversized-black\.webp(?:\?|$)/i.test(src));
    const priceLabel = (isGedi ? "From " : "") + money(p.minPrice);
    const img = gediCover || (p.handle === "thendi" ? THENDI_GALLERY.white.src : (p.handle === ABSOLUTE && absoluteWhitePhoto(p)) || images[0]) || "";
    galleryPhotos[p.handle] = gridGalleryPhotos(p.handle, [
      ...(gediCover ? [gediCover, ...images.filter(src => src !== gediCover)] : images),
      ...(p.handle === ABSOLUTE ? products.find(x => x.handle === ORANGE_EDITION)?.images || [] : []),
    ]);
    const cover = chitramImage(img);
    return `
      <a class="card" data-handle="${escapeHtml(p.handle)}" href="product.html?handle=${encodeURIComponent(p.handle)}">
        ${cover ? `<img loading="${index < 2 ? "eager" : "lazy"}" width="540" height="574" decoding="async" src="${escapeHtml(cover)}" alt="${escapeHtml(p.title)}">` : ""}
        <span class="card-label"><span class="card-title">${escapeHtml(p.title)}</span><span class="card-price">${priceLabel}</span></span>
      </a>`;
  }).join("");
  window.initChitramCards?.(grid, galleryPhotos);
}

const SIZE_GUIDES = {
  regular: {
    label: "Regular fit — size guide (inches)", cols: ["Size", "Chest", "Length"],
    rows: [["S",36,26],["M",38,27],["L",40,28],["XL",42,29],["2XL",44,30],["3XL",48,31],["4XL",50,32],["5XL",52,33]],
  },
  oversized: {
    label: "Oversized fit — size guide (inches)", cols: ["Size", "Chest", "Length", "Shoulder", "Sleeve"],
    rows: [["S",44,28,21,8],["M",46,29,22,8.5],["L",48,30,23,9],["XL",50,30,24,9.5],["XXL",52,30.5,25,10]],
  },
};
function guideForType(typeName) { return (typeName || "").toLowerCase().includes("regular") ? SIZE_GUIDES.regular : SIZE_GUIDES.oversized; }
function guideTable(g) {
  return `<div class="size-guide"><div class="sg-label">${g.label}</div><table><thead><tr>${g.cols.map((c)=>`<th>${c}</th>`).join("")}</tr></thead><tbody>${g.rows.map((r)=>`<tr>${r.map((v)=>`<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}

const THENDI_GALLERY = {
  black: { src: "assets/img/thendi/black.webp", alt: "Black Thendi tee, seated pose" },
  white: { src: "assets/img/thendi/white.webp", alt: "White Thendi tee, wall pose" },
  duo: { src: "assets/img/thendi/group.webp", alt: "Black and white Thendi tees, walking together" },
};

const BLUE_TICK_HOODIE_DUO = {
  src: "assets/img/blue-tick/hoodie-duo.webp",
  alt: "Black and white Blue Tick hoodies, Munnar",
};
const BLUE_TICK_GALLERY = {
  "Regular Tee": {
    black: { src: "assets/img/blue-tick/regular-black.webp", alt: "Black Blue Tick regular tee, Fort Kochi" },
    white: { src: "assets/img/blue-tick/regular-white.webp", alt: "White Blue Tick regular tee, Alappuzha" },
  },
  "Oversized Tee": {
    black: { src: "assets/img/blue-tick/oversized-black.webp", alt: "Black Blue Tick oversized tee, Fort Kochi" },
    white: { src: "assets/img/blue-tick/oversized-white.webp", alt: "White Blue Tick oversized tee, Alappuzha" },
  },
  Hoodie: { black: BLUE_TICK_HOODIE_DUO, white: BLUE_TICK_HOODIE_DUO },
};
const BLUE_TICK_PHOTOS = [...new Set(Object.values(BLUE_TICK_GALLERY).flatMap((colors) => Object.values(colors)))];

async function renderProduct() {
  const root = document.getElementById("product");
  if (!root) return;
  const search = new URLSearchParams(location.search);
  const handle = search.get("handle");
  const embedded = document.getElementById("product-data");
  const products = embedded ? JSON.parse(embedded.textContent) : await loadProducts();
  const absolute = products.find((x) => x.handle === ABSOLUTE);
  const orangeRecord = products.find((x) => x.handle === ORANGE_EDITION && x.colors?.includes("orange"));
  const p = (handle === ORANGE_EDITION && orangeRecord && absolute) || products.find((x) => x.handle === handle);
  if (!p) {
    root.innerHTML = `<div class="pinfo"><h1>Product unavailable</h1><p>This design is not currently live.</p><a class="back" href="index.html#shop">← Back to all designs</a></div>`;
    return;
  }
  const orange = p.handle === ABSOLUTE ? orangeRecord : null;
  // The combined page keeps separate live catalog records for server-validated checkout.
  const orangeTypes = orange ? p.types.filter((t) => orange.types.includes(t) && /regular|oversized/i.test(t)) : [];
  const grouped = orangeTypes.length > 0;
  const baseColors = Array.isArray(p.colors) ? p.colors : [];
  const colors = grouped ? [...new Set([...baseColors, "orange"])] : baseColors;
  const baseSizes = Array.isArray(p.sizes) ? p.sizes : [];
  const sizes = grouped ? [...new Set([...baseSizes, ...(orange.sizes || [])])] : baseSizes;
  const images = Array.isArray(p.images) ? p.images : [];
  if (window.PCAnalytics) PCAnalytics.track("product_view", { productId: p.handle, productTitle: p.title });

  const isThendi = p.handle === "thendi";
  const isBlueTick = p.handle === "blue-tick";
  const isCertifiedGadi = p.handle === CERTIFIED_GADI;
  const openOrange = grouped && handle === ORANGE_EDITION;
  const initialColor = openOrange ? "orange"
    : isCertifiedGadi && colors.includes("black") ? "black"
    : (isThendi || (p.handle === ABSOLUTE && absoluteWhitePhoto(p))) && colors.includes("white") ? "white"
    : colors[0] || "";
  const color = colors.includes(search.get("color")) ? search.get("color") : initialColor;
  const allowedTypes = grouped && color === "orange" ? orangeTypes : p.types;
  const defaultType = isCertifiedGadi && allowedTypes.includes("Oversized Tee") ? "Oversized Tee" : allowedTypes[0];
  const type = allowedTypes.includes(search.get("type")) ? search.get("type") : defaultType;
  const state = { type, color, size: search.get("size") || "M", imgIndex: 0 };
  const selectedProduct = () => grouped && state.color === "orange" ? orange : p;
  const selectedSizes = () => grouped && state.color === "orange" && orange.sizes?.length ? orange.sizes : baseSizes;
  if (!selectedSizes().includes(state.size)) state.size = selectedSizes()[0] || "";

  function blueTickLead() {
    return isBlueTick ? BLUE_TICK_GALLERY[state.type]?.[state.color.toLowerCase()] : null;
  }

  function galleryViews() {
    function photoAlt(index, src) {
      if (isThendi && /white-tendi/i.test(src)) return "White Thendi tee, flat front view";
      if (isThendi && /black-tendi/i.test(src)) return "Black Thendi tee, flat front view";
      return `${p.title} apparel design, ${index === 0 ? "primary product photo" : `product photo ${index + 1}`}`;
    }
    if (p.handle === ABSOLUTE) {
      const primary = state.color === "orange" ? orange?.images?.[0] : state.color === "white" ? absoluteWhitePhoto(p) || images[baseColors.indexOf(state.color)] : images[baseColors.indexOf(state.color)];
      return [...new Set([primary, ...images, ...(grouped ? orange.images || [] : [])].filter(Boolean))].map((src, i) => ({src, alt: photoAlt(i, src)}));
    }
    if (isCertifiedGadi) {
      const photos = images.flatMap((raw) => {
        const src = chitramImage(raw);
        const match = /\/(regular|oversized|hoodie)-(black|white)\.webp(?:\?|$)/i.exec(src);
        if (!match) return [];
        const [, fit, color] = match;
        return [{ src, alt: `${cap(color)} ${p.title} ${fit === "hoodie" ? "hoodie" : fit + " tee"} mockup`, mockup: true, fit, color }];
      });
      if (photos.length) {
        const fit = ({ "Regular Tee": "regular", "Oversized Tee": "oversized", Hoodie: "hoodie" })[state.type];
        const selected = photos.find(photo => photo.fit === fit && photo.color === state.color);
        return selected ? [selected, ...photos.filter(photo => photo !== selected)] : photos;
      }
    }
    const selected = blueTickLead();
    if (selected) {
      return [selected, ...BLUE_TICK_PHOTOS.filter((photo) => photo.src !== selected.src)]
        .map((photo) => ({ ...photo, mockup: true }));
    }
    const views = images.map((src, index) => ({ src, alt: photoAlt(index, src) }));
    if (isThendi && (state.color === "black" || state.color === "white")) {
      const lead = { ...THENDI_GALLERY[state.color], mockup: true };
      const duo = { ...THENDI_GALLERY.duo, mockup: true };
      if (state.color === "white") views.unshift(lead);
      else views.push(lead);
      views.push(duo);
    }
    return views;
  }
  let views = galleryViews();
  function thumbnailMarkup() {
    return views.map(({ src, alt, mockup }, index) => {
      const knownGediAsset = isCertifiedGadi && /^\/assets\/img\/certified-gedi\/(?:regular|oversized|hoodie)-(?:black|white)\.webp(?:\?|$)/.test(src);
      const preview = mockup && (!isCertifiedGadi || knownGediAsset) ? src.replace(/\.webp(?=\?|$)/, "-thumb.webp") : src;
      return `<button type="button" class="thumb-button" data-i="${index}" aria-label="View ${escapeHtml(alt)}" aria-pressed="${index === 0}"><img src="${escapeHtml(preview)}" loading="lazy" decoding="async" width="72" height="72" class="${index === 0 ? "active" : ""}" alt=""></button>`;
    }).join("");
  }

  root.innerHTML = `
    <div class="gallery">
      <div class="main product-photo-window" role="group" aria-label="Product photos"><img draggable="false" id="mainImg" src="${escapeHtml(views[0]?.src || "")}" alt="${escapeHtml(views[0]?.alt || p.title)}" fetchpriority="high" ${views[0]?.mockup ? `width="${isCertifiedGadi ? 700 : isBlueTick ? 960 : 1122}" height="${isCertifiedGadi ? 1120 : isBlueTick ? 1200 : 1402}" class="mockup"` : ""}></div>
      <div class="thumbs" id="thumbs">${thumbnailMarkup()}</div>
    </div>
    <div class="pinfo">
      <h1>${escapeHtml(p.title)}</h1><div class="price" id="price"></div>
      <div class="opt-group"><div class="label" id="typePillsLabel">Clothing type</div><div class="pills" id="typePills" role="group" aria-labelledby="typePillsLabel">${p.types.map((t)=>`<button class="pill" data-v="${escapeHtml(t)}">${escapeHtml(t)} — ${money(p.typePrices[t])}</button>`).join("")}</div></div>
      ${colors.length ? `<div class="opt-group"><div class="label" id="colorPillsLabel">Color</div><div class="pills" id="colorPills" role="group" aria-labelledby="colorPillsLabel">${colors.map((c)=>`<button class="pill" data-v="${escapeHtml(c)}">${escapeHtml(cap(c))}</button>`).join("")}</div></div>` : ""}
      ${sizes.length ? `<div class="opt-group"><div class="label" id="sizePillsLabel">Size</div><div class="pills" id="sizePills" role="group" aria-labelledby="sizePillsLabel">${sizes.map((s)=>`<button class="pill" data-v="${escapeHtml(s)}">${escapeHtml(s)}</button>`).join("")}</div></div>` : ""}
      <div class="buy-row"><button class="btn secondary" id="addBtn">Add to cart</button><button class="btn" id="buyBtn">Buy now</button></div>
      ${grouped ? '<p class="order-note">Orange is available in regular and oversized tees only.</p>' : ""}
      <div class="order-note" id="orderNote"></div><div id="sizeGuide"></div>
      <div class="desc">${p.body || ""}</div><a class="back" href="index.html">← Back to all designs</a>
    </div>`;

  const priceEl = document.getElementById("price");
  const noteEl = document.getElementById("orderNote");
  const buyBtn = document.getElementById("buyBtn");
  function currentPrice() { return Math.round(selectedProduct().typePrices[state.type]); }
  function summary() { return `${p.title} | ${state.type} | ${cap(state.color)} | Size ${state.size}`; }
  const sgEl = document.getElementById("sizeGuide");
  function paint() {
    priceEl.textContent = money(currentPrice());
    if (grouped) {
      document.getElementById("typePills")?.querySelectorAll("button").forEach((b) => {
        const t = b.dataset.v;
        b.disabled = state.color === "orange" && !orangeTypes.includes(t);
        b.textContent = b.disabled ? t + " — not in orange" : t + " — " + money(selectedProduct().typePrices[t]);
      });
      document.getElementById("colorPills")?.querySelectorAll("button").forEach((b) => { b.disabled = b.dataset.v === "orange" && !orangeTypes.includes(state.type); });
      document.getElementById("sizePills")?.querySelectorAll("button").forEach((b) => { b.disabled = !selectedSizes().includes(b.dataset.v); });
    }
    if (sgEl) sgEl.innerHTML = guideTable(guideForType(state.type));
    setActive("typePills", state.type); setActive("colorPills", state.color); setActive("sizePills", state.size);
    if (STORE_CONFIG.WORKER_URL) { noteEl.textContent = "Free delivery across India. Add multiple designs to one order!"; return; }
    const link = STORE_CONFIG.razorpayLinks[currentPrice()];
    if (link) noteEl.innerHTML = `On the payment page, mention: <b>${escapeHtml(summary())}</b> (we copy it to your clipboard when you tap Buy).`;
    else if (STORE_CONFIG.whatsappNumber) noteEl.textContent = "Ordering via WhatsApp — your selection is pre-filled in the message.";
    else noteEl.textContent = "Ordering is not set up yet. Store owner: add your Razorpay links in config.js.";
  }
  function setActive(id, val) {
    const box = document.getElementById(id);
    if (!box) return;
    box.querySelectorAll(".pill").forEach((button) => {
      const active = button.dataset.v === val;
      button.classList.toggle("on", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }
  function resetGallery() {
    views = galleryViews();
    thumbs.innerHTML = thumbnailMarkup();
    showView(0);
  }
  bindPills("typePills", (type) => {
    if (grouped && state.color === "orange" && !orangeTypes.includes(type)) return;
    const changed = state.type !== type;
    state.type = type;
    if ((isBlueTick || isCertifiedGadi) && changed) resetGallery();
    paint();
  });
  bindPills("colorPills", (color) => {
    if (grouped && color === "orange" && !orangeTypes.includes(state.type)) return;
    const changed = state.color !== color;
    state.color = color;
    if (grouped && !selectedSizes().includes(state.size)) state.size = selectedSizes()[0] || "";
    if ((isThendi || isBlueTick || isCertifiedGadi || p.handle === ABSOLUTE) && changed) resetGallery();
    paint();
  });
  bindPills("sizePills",(v)=>{state.size=v;paint();});

  const thumbs = document.getElementById("thumbs");
  const mainImg = document.getElementById("mainImg");
  function showView(index) {
    const view = views[index];
    if (!view) return;
    state.imgIndex = index;
    const isMockup = Boolean(view.mockup);
    mainImg.src = view.src;
    mainImg.alt = view.alt;
    if (isMockup) {
      mainImg.width = isCertifiedGadi ? 700 : isBlueTick ? 960 : 1122;
      mainImg.height = isCertifiedGadi ? 1120 : isBlueTick ? 1200 : 1402;
    } else {
      mainImg.removeAttribute("width");
      mainImg.removeAttribute("height");
    }
    mainImg.classList.toggle("mockup", isMockup);
    thumbs.querySelectorAll("button[data-i]").forEach((thumb) => {
      const active = Number(thumb.dataset.i) === index;
      thumb.setAttribute("aria-pressed", String(active));
      thumb.querySelector("img").classList.toggle("active", active);
    });
  }
  thumbs.addEventListener("click", (event) => {
    const thumb = event.target.closest("button[data-i]");
    if (thumb) showView(Number(thumb.dataset.i));
  });
 const photoWindow=root.querySelector(".product-photo-window");
 if(views.length>1){
  photoWindow.tabIndex=0;
  photoWindow.setAttribute("aria-description","Swipe or use the left and right arrow keys to view photos.");
  let gesture=null;
  const step=direction=>{
   const next=Math.max(0,Math.min(views.length-1,state.imgIndex+direction));
   if(next!==state.imgIndex)showView(next);
  };
  photoWindow.addEventListener("pointerdown",event=>{
   if(!event.isPrimary||event.button!==0)return;
   gesture={id:event.pointerId,x:event.clientX,y:event.clientY};
   photoWindow.setPointerCapture(event.pointerId);
  });
  photoWindow.addEventListener("pointerup",event=>{
   if(gesture?.id!==event.pointerId)return;
   const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
   gesture=null;
   if(Math.abs(dx)>=32&&Math.abs(dx)>Math.abs(dy)*1.3)step(dx<0?1:-1);
  });
  photoWindow.addEventListener("pointercancel",()=>{gesture=null});
  photoWindow.addEventListener("lostpointercapture",()=>{gesture=null});
  photoWindow.addEventListener("keydown",event=>{
   if(event.key!=="ArrowLeft"&&event.key!=="ArrowRight")return;
   event.preventDefault();
   step(event.key==="ArrowLeft"?-1:1);
  });
 }
  const addBtn = document.getElementById("addBtn");
  const cartOn = !!(STORE_CONFIG.WORKER_URL && window.Cart);
  if (!cartOn && addBtn) addBtn.style.display = "none";
  function cartItem(){const sku=selectedProduct();return{productId:sku.handle,title:sku.title,variant:`${state.type} / ${cap(state.color)} / ${state.size}`,price:currentPrice(),img:(p.handle===ABSOLUTE||isCertifiedGadi)?(views[0]?.src||""):(blueTickLead()?.src||images[0]||"")};}
  if (cartOn && addBtn) addBtn.addEventListener("click",()=>Cart.add(cartItem(),false));
  buyBtn.addEventListener("click",async()=>{
    if(cartOn){Cart.add(cartItem(),true);return;}
    const price=currentPrice(),link=STORE_CONFIG.razorpayLinks[price];
    if(link){try{await navigator.clipboard.writeText(summary())}catch(e){} window.open(link,"_blank");}
    else if(STORE_CONFIG.whatsappNumber){const msg=encodeURIComponent(`Hi! I want to order:\n${summary()}\nPrice: ${money(price)}`);window.open(`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${msg}`,"_blank");}
    else alert("Ordering is not configured yet. Add Razorpay links in config.js.");
  });
  function bindPills(id,fn){const box=document.getElementById(id);if(!box)return;box.addEventListener("click",(e)=>{const b=e.target.closest(".pill");if(b)fn(b.dataset.v);});}
  paint();
}

function cap(s){return s?s[0].toUpperCase()+s.slice(1):s;}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

(function fillFooter(){
  const ig=document.getElementById("igLink");if(ig){if(STORE_CONFIG.instagram)ig.href="https://instagram.com/"+STORE_CONFIG.instagram.replace("@","");else ig.style.display="none";}
  const wa=document.getElementById("waLink");if(wa){if(STORE_CONFIG.whatsappNumber)wa.href="https://wa.me/"+STORE_CONFIG.whatsappNumber;else wa.style.display="none";}
  const set=(id,val,prefix)=>{const el=document.getElementById(id);if(el)el.textContent=val?(prefix||"")+val:"";};
  set("fEmail",STORE_CONFIG.email);set("fPhone",STORE_CONFIG.phone);set("fAddress",STORE_CONFIG.address);
})();

renderGrid();
renderProduct();
