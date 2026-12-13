import test from "node:test";
import assert from "node:assert/strict";
import {access,readFile} from "node:fs/promises";
import {homePage,productPage,shoppingFeed,sitemap} from "../lib/store-seo.mjs";
const p=(handle,title=handle)=>({handle,title,types:["Regular Tee"],colors:["white"],sizes:["M"],typePrices:{"Regular Tee":500},minPrice:500,images:["/assets/img/chitram/example.webp"],body:"<p>Product details</p>"});
const products=[p("thendi","Thendi"),p("blue-tick","Blue Tick"),p("absolute-ezhutachan","Absolute Ezhutachan"),p("absolute-ezhutachan-orange"),p("ezhutachan"),p("patelar"),p("chitram")];
test("build keeps dynamic pages and static commerce assets on their correct routes",async()=>{
  await Promise.all(["cart.html","contact.html","policies.html","assets/css/chitram-storefront.css","assets/css/chitram-inner.css","assets/img/chitram/chitram-desktop.webp","assets/img/chitram/chitram-mobile-detail.webp","assets/js/cart.js","assets/js/chitram-music.js","assets/audio/theme.mp3"].map(x=>access("dist/"+x)));
  const cfg=JSON.parse(await readFile("vercel.json","utf8"));
  assert.equal(cfg.functions["api/seo.mjs"].includeFiles,"{index.html,product.html}");
  for(const [source,view] of [["/","home"],["/product.html","product"],["/feed.xml","feed"],["/sitemap.xml","sitemap"]])assert.ok(cfg.rewrites.some(r=>r.source===source&&r.destination==="/api/seo?view="+view));
});
test("production home renders live links and product does not inherit preview checkout",async()=>{
  const home=homePage(await readFile("index.html","utf8"),products);
  assert.match(home,/data-handle="ezhutachan"/);
  assert.ok(home.indexOf('data-handle="blue-tick"')<home.indexOf('data-handle="thendi"'));
  assert.doesNotMatch(home,/data-handle="absolute-ezhutachan-orange"|preview-catalog|checkout is disabled/i);
  const product=productPage(await readFile("product.html","utf8"),products[0],new URLSearchParams("type=Regular+Tee&color=white"),products);
  assert.match(product,/<link rel="canonical" href="https:\/\/www\.petrocrib\.in\/product\.html\?handle=thendi">/);
  assert.match(product,/application\/ld\+json/);
  assert.match(product,/id="product-data"/);
  assert.match(product,/White Thendi tee worn beside a wall/);
  assert.doesNotMatch(product,/product-loading|id="footer-contact"/);
  assert.equal((product.match(/class="related-card"/g)||[]).length,4);
  assert.match(shoppingFeed(products),/<g:price>500.00 INR/);
  assert.match(sitemap(products),/product\.html\?handle=thendi/);
});

test("customer order tracking ships as a static, noindex page with no customer data", async () => {
  const page = await readFile("dist/track-order.html", "utf8");
  const home = await readFile("index.html", "utf8");
  assert.match(page, /name="robots" content="noindex"/);
  assert.match(page, /chitram-inner\.css/);
  assert.match(page, /id="track-reference"/);
  assert.match(page, /autocomplete="one-time-code"/);
  assert.match(page, /id="track-result" hidden/);
  assert.match(home, /href="\/track-order\.html">Track Order/);
  assert.doesNotMatch(page, /data-tracking-demo|example\.test|DEMO123456/);
  assert.doesNotMatch(page, /<form[^>]+action=/i);
});
