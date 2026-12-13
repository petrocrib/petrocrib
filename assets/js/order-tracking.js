(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const lookup = $("track-lookup"), verify = $("track-verify"), result = $("track-result");
  const ref = $("track-reference"), email = $("track-email"), code = $("track-code"), notice = $("track-notice");
  const resend = $("track-resend"), steps = [...document.querySelectorAll(".track-steps li")];
  const courier = $("track-courier"), shipping = $("track-shipping"), timeline = $("track-timeline");

  let challengeId = "", timer, busy = false, generation = 0;
  const statuses = {
    PAID: ["Order confirmed", "Your payment is confirmed. We’re getting your order ready.", 0],
    CONFIRMED: ["Order confirmed", "We’re getting your order ready.", 0],
    PACKED: ["Packed", "Your parcel is packed and waiting to ship.", 1],
    SHIPPED: ["Shipped", "Your parcel is on its way. Check the courier for scan-by-scan updates.", 2],
    DELIVERED: ["Delivered", "Your order is marked as delivered.", 3],
    CANCELLED: ["Cancelled", "Your order is marked as cancelled."],
    RETURNED: ["Returned", "Your parcel is marked as returned."],
    REFUNDED: ["Refunded", "Your order is marked as refunded."]
  };
  function show(n) {
    [lookup,verify,result].forEach((node,i) => {node.hidden = n !== i;});
    steps.forEach((step,i) => i === n ? step.setAttribute("aria-current","step") : step.removeAttribute("aria-current"));
    notice.textContent = "";
  }
  function reset(clear = false) {
    generation++;
    challengeId = "";
    code.value = "";
    shipping.replaceChildren(); timeline.replaceChildren();
    courier.removeAttribute("href"); courier.hidden = true;
    $("track-order-ref").textContent = $("track-result-title").textContent = $("track-status-note").textContent = "";
    if (clear) lookup.reset();
    show(0);
    if (!clear) ref.focus();
  }
  let demoRequest=false;
  async function post(data) {
    if (data.action === "request") {
      demoRequest = data.reference === "PC-2026-00001" && data.email.toLowerCase() === "demo@example.com";
      return {challengeId:"sample"};
    }
    if (!demoRequest || data.code !== "12345678") throw new Error("That code is incorrect. Use the sample details above.");
    demoRequest=false;
    return {order:{reference:"PC-2026-00001",status:"SHIPPED",courier:"Delhivery (sample)",trackingNumber:"DEMO123456",courierUrl:null}};
  }
  function setBusy(on) {
    busy = on;
    [lookup,verify].forEach(form => {
      form.setAttribute("aria-busy",String(on));
      form.querySelector("button[type=submit]").disabled = on;
    });
  }
  function startCooldown() {
    clearTimeout(timer);
    resend.disabled = true;
    timer = setTimeout(() => { resend.disabled = false; },60000);
  }
  async function request() {
    if (busy) return;
    const reference = ref.value.trim().toUpperCase();
    if (!/^PC-(?:[0-9]{4}-[0-9]{5,12}|[0-9]{6}-[A-F0-9]{6})$/.test(reference)) {
      notice.textContent = "Enter the full PC- order number from your confirmation email.";
      ref.focus(); return;
    }
    setBusy(true);
    const current = ++generation;
    try {
      const data = await post({action:"request",reference,email:email.value.trim()});
      if (current !== generation) return;
      challengeId = data.challengeId;
      code.value = "";
      show(1); startCooldown(); code.focus();
    } catch (err) {
      if (current === generation) notice.textContent = err instanceof TypeError || err.name === "TimeoutError" ?
        "Couldn’t reach order tracking. Check your connection and try again." : err.message;
    } finally {setBusy(false);}
  }
  function render(order) {
    const [title,note,stage] = Object.hasOwn(statuses,order.status) ? statuses[order.status] : statuses.CONFIRMED;
    $("track-order-ref").textContent = order.reference;
    $("track-result-title").textContent = title;
    $("track-status-note").textContent = note;
    timeline.replaceChildren();
    timeline.hidden = stage === undefined;
    if (!timeline.hidden) ["Confirmed","Packed","Shipped","Delivered"].forEach((label,i) => {
      const li = document.createElement("li"); li.textContent = label;
      if (i <= stage) li.classList.add("reached");
      if (i === stage) li.setAttribute("aria-current","step");
      timeline.append(li);
    });
    shipping.replaceChildren();
    for (const [label,value] of [["Courier",order.courier],["Tracking number",order.trackingNumber]]) {
      if (!value) continue;
      const dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = label; dd.textContent = value; shipping.append(dt,dd);
    }
    shipping.hidden = !shipping.childElementCount;
    courier.hidden = true; courier.removeAttribute("href");
    try {
      const url = new URL(order.courierUrl);
      if (url.protocol === "https:" && ["www.delhivery.com","www.bluedart.com","www.ekartlogistics.com"].includes(url.hostname)) {
        courier.href = url.href; courier.hidden = false;
      }
    } catch {}
    show(2); $("track-result-title").focus();
  }
  lookup.addEventListener("submit", event => {event.preventDefault(); request();});
  resend.addEventListener("click", request);
  $("track-edit").addEventListener("click", () => reset());
  $("track-reset").addEventListener("click", () => { reset(true); ref.focus(); });
  verify.addEventListener("submit", async event => {
    event.preventDefault();
    if (busy || !challengeId) return;
    const current = generation;
    setBusy(true);
    try {
      const data = await post({action:"verify",challengeId,code:code.value.trim()});
      if (current === generation) { challengeId = ""; code.value = ""; render(data.order); }
    } catch (err) {
      if (current === generation) notice.textContent = err instanceof TypeError || err.name === "TimeoutError" ?
        "Couldn’t reach order tracking. Check your connection and try again." : err.message;
    } finally {setBusy(false);}
  });
  addEventListener("pageshow", event => {if (event.persisted) reset(true);});
  try {
    const cart = JSON.parse(localStorage.getItem("pc_cart") || "[]");
    if (Array.isArray(cart)) $("cartCount").textContent = cart.reduce((sum,line) => sum + (Number(line.qty) || 0),0);
  } catch {}
  ref.value="PC-2026-00001"; email.value="demo@example.com";
  show(0);
})();
