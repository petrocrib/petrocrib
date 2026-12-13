window.initChitramCards = (grid, galleryPhotos) => {
const mobile = matchMedia("(max-width:670px)");
const cards = Array.from(grid.querySelectorAll(".card"));
const galleries = [];
let featured = null;
let frame = 0;
function highlightCard() {
  frame = 0;
  const target = window.innerHeight * .51;
  let next = null, distance = window.innerHeight * .39;
  if (mobile.matches) {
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
  if (!photo) return;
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
    Promise.race([decoded, new Promise(resolve => setTimeout(resolve,170))]).then(() => {
      if (token !== animationId) return;
      render();
      motion = photo.animate([
        {opacity:.85, transform:"translateX("+(8*direction)+"px)"},
        {opacity:1, transform:"translateX(0)"}
      ], {duration:150,easing:"ease-out"});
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
    if (Math.abs(dx) < 32 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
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


};
