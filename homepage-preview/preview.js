"use strict";
const modal = document.getElementById("preview-dialog");
const title = document.getElementById("dialog-title");
const price = document.getElementById("dialog-price");
const image = document.getElementById("dialog-image");
document.querySelectorAll(".card").forEach(card => card.addEventListener("click", () => {
  title.textContent = card.querySelector(".card-title").textContent;
  price.textContent = card.querySelector(".card-price").textContent;
  image.src = card.querySelector("img").src;
  image.alt = title.textContent;
  image.hidden = false;
  modal.showModal();
}));
document.querySelector("[data-bag]").addEventListener("click", () => {
  title.textContent = "Cart"; price.textContent = ""; image.hidden = true;
  modal.showModal();
});
const menu = document.querySelector(".mobile-menu");
menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { menu.open = false; }));
document.querySelector(".dialog-close").addEventListener("click", () => modal.close());

const galleryPhotos = {"ezhutachan":["https://b0vhds87jdklewof.public.blob.vercel-storage.com/products/ezhutachan/1796826905441-petrocrib-01-no-context-compact-kerala-mockup-S4RG2nmVuN3pqNrGfqZNq8pqiQcdX6.png","https://b0vhds87jdklewof.public.blob.vercel-storage.com/products/ezhutachan/1796827086083-01-no-context-white-tee-mockup-cvjkMZUUq7imiywfQRe2LFGSMIuYUC.png"],"absolute-ezhutachan":["https://b0vhds87jdklewof.public.blob.vercel-storage.com/products/absolute-ezhutachan/1796827245891-02-absolute-ezhutachan-black-tee-mockup-f1xpWFJ6DuB76HnbCM5Z0h0CB1aY6K.png","https://b0vhds87jdklewof.public.blob.vercel-storage.com/products/absolute-ezhutachan/1796827371381-petrocrib-02-absolute-ezhutachan-kerala-mockup-LCha42x6NeZNLijGPQz046rejRFgJo.png","https://b0vhds87jdklewof.public.blob.vercel-storage.com/products/absolute-ezhutachan-orange/1796827887188-02-absolute-ezhutachan-orange-swatch-mockup-qLN98ZFOmIHPxqnFA2DKFvY10FHhfA.png"],"absolute-ayyappa":["https://b0vhds87jdklewof.public.blob.vercel-storage.com/products/new-product/1788296271979-new-project---mockup-U65HDgguUwx5dDlRAmi3Scg8IXbsVc.png","https://b0vhds87jdklewof.public.blob.vercel-storage.com/products/new-product/1788296256561-new-project---mockup-a7KItrYpWEko5f4BHPj8yuELv3XcgN.png"],"thendi":["https://b0vhds87jdklewof.public.blob.vercel-storage.com/products/tendi/1795371879006-white-tendi-66pICpFOa4kc1OCF9qURmk2zNtCsK3.png","https://b0vhds87jdklewof.public.blob.vercel-storage.com/products/tendi/1795371901726-black-tendi-aYLXXyTPJmQuYfqUK4SKzNy1h7ssTx.png"],"vadakkan-veetil-kochukunj":["https://cdn.shopify.com/s/files/1/0822/6131/1744/files/STRANGE-Mockup_6636d9ec-43ac-492a-8ab2-60129ed556a5.png?v=1776790266","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/STRANGE-Mockup_5.png?v=1776790266","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/STRANGE-Mockup_4.png?v=1776790266","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/STRANGE-Mockup_1.png?v=1776790266"],"rizz-khan-oversized":["https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Riyaz_Khan.png?v=1773302779","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Riyaz_Khan1.png?v=1773302838","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/RIZZKHAN.jpg?v=1773302856","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/RIZZKHANMOCKUPOFWHITESHIRT.jpg?v=1773124448","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Riyaz_Khan_-_Mockup.png?v=1773124448","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/artboard_83.jpg?v=1773124448"],"thakida-thakida-christy-regular-tee":["https://cdn.shopify.com/s/files/1/0822/6131/1744/files/ThakidaThakidaChristyMockup.jpg?v=1774374081","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Christy_-_Mockup_2.png?v=1774374081","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Christy_-_Mockup_4.png?v=1774374081","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Christy_-_Mockup_3.png?v=1774374081"],"trust-me-bruv":["https://cdn.shopify.com/s/files/1/0822/6131/1744/files/TRUST_ME_BRUV.png?v=1773317966","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/TMBMockup.jpg?v=1773124444","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/TRUST_ME_BRUV_Copy_-_Mockup.png?v=1773124444","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/TMBMockup_1.jpg?v=1773124444","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/TMBMockup_4.jpg?v=1773124444","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/TMBMockup_3.jpg?v=1773124444"],"shaji-paapan":["https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Shaji_Paapan_-_Mockup_Virtual_Model_2.jpg?v=1774374404","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Shaji_Paapa.png?v=1774374404","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/ShajiPaapan.png?v=1774374404","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Shaji_Paapan.png?v=1774374404"],"thats-the-spirit":["https://cdn.shopify.com/s/files/1/0822/6131/1744/files/UntitledProject-Mockup.png?v=1773124442","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/UntitledProject-Mockup_1.png?v=1773124442","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/UntitledProject-Artboard6.png?v=1773124441","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Untitled_Project_-_Mockup_1.png?v=1773124442","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Untitled_Project_-_Mockup.png?v=1773124442"],"charged":["https://cdn.shopify.com/s/files/1/0822/6131/1744/files/ChargedMockup.jpg?v=1773124440","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/ChargedMockup_1.jpg?v=1773124440"],"major-sreekumar":["https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Major.jpg?v=1773330872","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Major_Sreekumar.jpg?v=1773330894","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/MS.jpg?v=1773330908","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Major_Sreekumar_-_Mockup.png?v=1773124439","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Major_Sreekumar_-_Mockup_1.png?v=1773124439","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/ss.png?v=1773124439"],"better-call-thekumootil":["https://cdn.shopify.com/s/files/1/0822/6131/1744/files/BetterCallThekumootil.jpg?v=1773301516","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/BetterCallThekumootil.png?v=1773301536","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/BetterCallThekumoot.png?v=1773301569","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/BetterCallThekumootilRegular.jpg?v=1773301587","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/BetterCallThekumoo.png?v=1773301602","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/BetterCallThekumootil-Mockup_3.png?v=1773124438"],"raju-gosling-1":["https://cdn.shopify.com/s/files/1/0822/6131/1744/files/RAJUGOSLIN.png?v=1773297270","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/RAJUGOSLING.png?v=1773296978","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/RAJUGOSLING-11.png?v=1773297020","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/RAJU_GOSLING.jpg?v=1773297247"],"anthass":["https://cdn.shopify.com/s/files/1/0822/6131/1744/files/men-rnhs-0024.png?v=1773124437","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/men-rnhs-0038.png?v=1773124435","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/New_Project_-_Mockup_1.png?v=1773124435","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/New_Project_-_Mockup.png?v=1773124435","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/New_Project_-_Mockup_2.png?v=1773124435","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/New_Project_-_Mockup_3.png?v=1773124435"],"vijay-let-it-happen":["https://cdn.shopify.com/s/files/1/0822/6131/1744/files/LIH.jpg?v=1773241644","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/LIHWhiteMockup.jpg?v=1773124433","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/WhatsApp_Image_2025-11-09_at_01.44.37_a234f486.jpg?v=1773124433","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/WhatsApp_Image_2025-11-09_at_01.44.37_dc2ee539.jpg?v=1773124433"],"literally-sojappan":["https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Literally_Sojappan_-_Mockup_dfbb47c1-0634-47c9-9a2f-7d83dd641b90.png?v=1773124432","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Literally_Sojappan_-_Mockup.png?v=1773124432","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/LiterallySojappan-Mockup_1.png?v=1773124432","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/LiterallySojappan-Mockup.png?v=1773124432"],"thakarkunnu-mosham":["https://cdn.shopify.com/s/files/1/0822/6131/1744/files/S.png?v=1773124430","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/TM1_Virtual_Model.jpg?v=1774375039","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Untitled_Project_-_Mockup_1_Virtual_Model_1.jpg?v=1774375039","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/TM1.png?v=1774375039","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/UntitledProject-Mockup_1_33b5a5e5-bf98-4162-ad65-ec6f841361ba.png?v=1774375039","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/UntitledProject-Mockup_909ca65c-46af-43ed-8057-15215021f9b7.png?v=1774375039"],"chitram":["https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Chitram.png?v=1773331090","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Chitramm.png?v=1773331104","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Chhitram.png?v=1773331123","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Chittram.png?v=1773331155","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Chitrammm.png?v=1773331169","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Chitraam.png?v=1773331184"],"sagar-alias-jacky":["https://cdn.shopify.com/s/files/1/0822/6131/1744/files/SAJ.jpg?v=1773331425","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/SSAAAJ_Virtual_Model.jpg?v=1774374969","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/SAJ_Mockup_Virtual_Model.jpg?v=1774374969","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/SAAJ.png?v=1774374969"],"central-shree":["https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Virtual_Model-689fd544-90e4-45fc-b8a2-0f7d256d6db9.jpg?v=1774374539","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Central_Shree_PNG_Virtual_Model.jpg?v=1774374539","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/MG.png?v=1774374539","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/MGS.png?v=1774374539","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/MGSree.png?v=1774374539","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/STRANGE-Mockup_3.png?v=1774374539","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/STRANGE-Mockup_6.png?v=1774374539","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/STRANGE-Mockup.png?v=1774374539"],"patelar":["https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Bhaskara_Patelar.png?v=1774374798","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Untitled_Project_-_Mockup_1_bf084e18-ff55-4482-9e69-1b9f755eff90.png?v=1774374798","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Patele_Virtual_Model.jpg?v=1774374798","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Patelar.png?v=1774374798","https://cdn.shopify.com/s/files/1/0822/6131/1744/files/Bhaskara_P.png?v=1774374798"],"blue-tick":["https://b0vhds87jdklewof.public.blob.vercel-storage.com/products/blue-tick/1795953875849-regular-black-cbP8e3Q6QkW5IRVTHngL45t0c9aaK9.webp"]};
const mobile = matchMedia("(max-width:670px)");
const cards = Array.from(document.querySelectorAll(".card"));
const galleries = [];
let featured = null;
let frame = 0;
function highlightCard() {
  frame = 0;
  const target = window.innerHeight * .51;
  let next = null, distance = window.innerHeight * .39;
  if (mobile.matches && !modal.open) {
    for (const card of cards) {
      const rect = card.getBoundingClientRect();
      const delta = Math.abs(rect.top + rect.height / 2 - target);
      if (delta < distance && rect.bottom > 0 && rect.top < window.innerHeight) {
        next = card; distance = delta;
      }
    }
  }
  if (next !== featured) {
    featured?.classList.remove("card-featured");
    featured = next;
    featured?.classList.add("card-featured");
  }
}
function queueHighlight() {
  if (!frame) frame = requestAnimationFrame(highlightCard);
}
cards.forEach(card => {
  const photo = card.querySelector("img");
  const product = card.querySelector(".card-title").textContent;
  const cover = photo.getAttribute("src");
  const urls = Array.from(new Set([cover, ...(galleryPhotos[card.dataset.handle] || [])]));
  if (urls.length < 2) return;
  const dots = document.createElement("span");
  dots.className = "gallery-dots";
  dots.setAttribute("aria-hidden", "true");
  urls.forEach(() => dots.append(document.createElement("i")));
  const label = document.createElement("span");
  label.className = "gallery-status";
  label.textContent = "Swipe photos or use left and right arrow keys.";
  label.id = "gallery-" + card.dataset.handle;
  label.setAttribute("aria-live","polite");
  card.append(dots, label);
  card.classList.add("has-gallery");
  let index = 0, start = null, changedAt = -Infinity;
  let animationId = 0, motion = null;
  let requested = index;
  function show(n, announce = true, direction = 0) {
    requested = (n + urls.length) % urls.length;
    const next = requested;
    const token = ++animationId;
    motion?.cancel();
    function render() {
      if (token !== animationId) return;
      index = next;
      photo.src = urls[index];
      photo.alt = index ? product + ", photo " + (index + 1) : product;
      Array.from(dots.children).forEach((dot,i) => dot.classList.toggle("current", i === index));
      if (announce) label.textContent = "Photo " + (index + 1) + " of " + urls.length + ". Use left and right arrow keys to browse.";
    }
    if (!direction || !mobile.matches || matchMedia("(prefers-reduced-motion:reduce)").matches) { render(); return; }
    const incoming = new Image();
    incoming.src = urls[next];
    const decoded = incoming.decode().catch(() => {});
    const restingTransform = "translateY(var(--card-lift,0px)) scale(var(--card-scale,1))";
    const turn = angle => "perspective(850px) " + restingTransform + " rotateY(" + angle + "deg)";
    motion = card.animate([
      {transform:turn(0), filter:"brightness(1)"},
      {transform:turn(-90 * direction), filter:"brightness(.93)"}
    ], {duration:175,easing:"cubic-bezier(.55,.05,.78,.4)",fill:"forwards"});
    Promise.all([motion.finished.catch(() => {}), Promise.race([decoded, new Promise(resolve => setTimeout(resolve,225))])]).then(() => {
      if (token !== animationId) return;
      render();
      motion.cancel();
      motion = card.animate([
        {transform:turn(90 * direction), filter:"brightness(.93)"},
        {transform:turn(0), filter:"brightness(1)"}
      ], {duration:225,easing:"cubic-bezier(.22,.65,.28,1)"});
    });
  }
  galleries.push({ card, reset: () => { if (index !== 0 || requested !== 0) show(0,false); } });
  dots.firstElementChild.classList.add("current");
  card.addEventListener("pointerdown", e => {
    changedAt = -Infinity;
    if (mobile.matches && e.isPrimary && e.button === 0 && card.contains(e.target))
      start = {id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  card.addEventListener("pointercancel", () => { start = null; });
  card.addEventListener("pointerup", e => {
    if (!start || start.id !== e.pointerId) return;
    const dx=e.clientX-start.x, dy=e.clientY-start.y;
    start = null;
    if (Math.abs(dx) < 32 || Math.abs(dx) < Math.abs(dy) * 1.25) {
      if (e.pointerType === "touch" && Math.hypot(dx,dy) < 8) {
        changedAt = performance.now();
        card.click();
      }
      return;
    }
    changedAt = performance.now();
    const direction = dx < 0 ? 1 : -1;
    show(requested + direction, true, direction);
  });
  card.addEventListener("click", e => {
    if (e.detail && performance.now() - changedAt < 420) {
      e.preventDefault(); e.stopImmediatePropagation(); changedAt = -Infinity;
    }
  }, true);
  card.addEventListener("keydown", e => {
    if (!mobile.matches || !["ArrowLeft","ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    const direction = e.key === "ArrowRight" ? 1 : -1;
    show(requested + direction, true, direction);
  });
});
function syncGalleries() {
  for (const {card,reset} of galleries) {
    if (mobile.matches) card.setAttribute("aria-describedby", "gallery-" + card.dataset.handle);
    else { card.removeAttribute("aria-describedby"); reset(); }
  }
  queueHighlight();
}
mobile.addEventListener("change", syncGalleries);
window.addEventListener("scroll", queueHighlight, {passive:true});
window.addEventListener("resize", queueHighlight, {passive:true});
syncGalleries();
