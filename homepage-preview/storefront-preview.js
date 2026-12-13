"use strict";
const dollar = value => "₹" + Number(value).toLocaleString("en-IN");
const buyKey = "petrocrib-design-preview-cart-v1";
const get = selector => document.querySelector(selector);
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const find = h => PREVIEW_PRODUCTS.find(x => x.handle === h);
const themeOrder = ["ezhutachan","absolute-ezhutachan","blue-tick","thendi","better-call-thekumootil","sagar-alias-jacky","thakida-thakida-christy-regular-tee"];
const cap = text => text ? text[0].toUpperCase()+text.slice(1) : "";
const href = h => "product.html?handle="+encodeURIComponent(h);
const relatedOptions = (item) => [...new Map([...themeOrder.map(find).filter(Boolean),...PREVIEW_PRODUCTS].map(x=>[x.handle,x])).values()]
  .filter(x=>x.handle!==item.handle&&x.handle!=="absolute-ezhutachan-orange").slice(0,4);
function selectedVariant(item,type,color){
  const source=item.handle==="absolute-ezhutachan"&&color==="orange"?find("absolute-ezhutachan-orange"):item;
  if(!source?.types.includes(type)||!source.colors.includes(color)||!Number.isFinite(Number(source.prices[type])))return null;
  return source;
}
function readCart(){
  try {
    const rows=JSON.parse(sessionStorage.getItem(buyKey)||"[]");
    return Array.isArray(rows)?rows.filter(r=>{
      if(!r||typeof r.handle!=="string"||!Number.isInteger(r.qty)||r.qty<1||r.qty>10)return false;
      const p=find(r.handle);
      return p&&selectedVariant(p,r.type,r.color)?.sizes.includes(r.size);
    }).slice(0,20):[];
  }catch{return [];}
}
function writeCart(cart){try{sessionStorage.setItem(buyKey,JSON.stringify(cart));return true}catch{return false}}
function previewProduct(){
 const root=get("#product");if(!root)return;
 const query=new URLSearchParams(location.search);
 const handle=query.get("handle"),orangeHandle="absolute-ezhutachan-orange";
 const item=find(handle===orangeHandle?"absolute-ezhutachan":handle),orange=item?.handle==="absolute-ezhutachan"?find(orangeHandle):null;
 if(!item){root.innerHTML='<div class="pinfo"><h1>Design unavailable</h1><a href="index.html#shop" class="back">Back to all designs</a></div>';return}
 document.title=item.title+" | Petrocrib";
 const colors=[...new Set([...item.colors,...(orange?.colors||[])])];
 const st={color:handle===orangeHandle?"orange":colors.includes(query.get("color"))?query.get("color"):item.handle==="thendi"||orange?"white":colors[0],type:query.get("type"),size:query.get("size")||"M",photo:0};
 if(!colors.includes(st.color))st.color=colors[0];
 const variant=()=>st.color==="orange"&&orange?orange:item;
 const available=()=>variant().types;
 const fix=()=>{if(!available().includes(st.type))st.type=available()[0];if(!variant().sizes.includes(st.size))st.size=variant().sizes[0]};
 fix();
 const photos=()=>{
  const all=item.images;
  let lead=st.color==="orange"&&orange?orange.images[0]:st.color==="white"?(all.find(u=>/white-tendi|absolute-ezhutachan-kerala|white-tee/i.test(u))||all[0]):st.color==="black"?(all.find(u=>/black-tendi|black-tee|regular-black/i.test(u))||all[0]):all[0];
  return [...new Set([lead,...all,...(orange?.images||[])].filter(Boolean))];
 };
 const choices=(label,key,opts,caption)=>'<div class="opt-group"><div class="label">'+label+'</div><div class="pills" role="group" aria-label="'+label+'">'+opts.map(v=>'<button type="button" class="pill'+(st[key]===v?' on':'')+'" data-option="'+key+'" data-value="'+esc(v)+'" aria-pressed="'+(st[key]===v)+'">'+esc(caption(v))+'</button>').join('')+'</div></div>';
 const sizeGuide=()=>{
  const regular=st.type?.includes("Regular");
  const rows=regular?[["S",36,26],["M",38,27],["L",40,28],["XL",42,29],["2XL",44,30],["3XL",48,31],["4XL",50,32],["5XL",52,33]]:[["S",44,28,21,8],["M",46,29,22,8.5],["L",48,30,23,9],["XL",50,30,24,9.5],["XXL",52,30.5,25,10]];
  return '<div class="size-guide"><div class="sg-label">'+(regular?'Regular':'Oversized')+' fit · size guide (inches)</div><table><thead><tr><th>Size</th><th>Chest</th><th>Length</th>'+(regular?'':'<th>Shoulder</th><th>Sleeve</th>')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 };
 root.innerHTML='<div class="gallery"><div class="main product-photo-window" role="group" aria-label="Product photos"><img id="mainImg" alt="" fetchpriority="high" draggable="false"></div><div class="thumbs" id="thumbs"></div></div><div class="pinfo"><h1>'+esc(item.title)+'</h1><div class="price" id="price"></div><div id="variants"></div><div class="buy-row"><button class="btn secondary" type="button" data-buy="add">Add to cart</button><button class="btn" type="button" data-buy="now">Buy now</button></div><p class="order-note" id="preview-cart-note" role="status">Preview cart only. No orders or payments will be placed.</p><div id="size-guide-preview"></div><div class="desc">'+esc(item.description)+'</div><a class="back" href="index.html#shop">← Back to all designs</a></div>';
 function showPhoto(idx, updateThumbs=false){
  const all=photos();st.photo=idx;
  const image=get("#mainImg");image.src=all[idx];image.alt=item.title+", photo "+(idx+1);
  if(updateThumbs)get("#thumbs").innerHTML=all.map((url,n)=>'<button type="button" class="thumb-button" data-photo="'+n+'" aria-label="View photo '+(n+1)+'"><img src="'+esc(url)+'" alt="" width="72" height="72" loading="lazy"></button>').join('');
  for(const [i,button] of [...get("#thumbs").children].entries()){button.setAttribute("aria-pressed",String(i===idx));button.firstElementChild.classList.toggle("active",i===idx);}
 }
 function paint(){
  get("#price").textContent=dollar(variant().prices[st.type]);
  get("#variants").innerHTML=choices("Clothing type","type",available(),k=>k+" · "+dollar(variant().prices[k]))+choices("Color","color",colors,cap)+choices("Size","size",variant().sizes,x=>x);
  get("#size-guide-preview").innerHTML=sizeGuide();
 }
 const photoWindow=root.querySelector(".product-photo-window");
 if(photos().length>1){
  photoWindow.tabIndex=0;
  photoWindow.setAttribute("aria-description","Swipe or use the left and right arrow keys to view photos.");
  let gesture=null;
  const step=direction=>{
   const next=Math.max(0,Math.min(photos().length-1,st.photo+direction));
   if(next!==st.photo)showPhoto(next);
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
 showPhoto(0,true);paint();
 get("#related").hidden=false;
 get(".related-grid").innerHTML=relatedOptions(item).map(x=>'<a class="related-card" href="'+href(x.handle)+'"><div class="related-photo"><img src="'+esc(x.images[0])+'" alt="" loading="lazy"></div><strong>'+esc(x.title)+'</strong></a>').join('');
 root.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  const {option,value,buy,photo}=b.dataset;
  if(option){const oldColor=st.color;st[option]=value;fix();paint();if(oldColor!==st.color)showPhoto(0,true);[...get("#variants").querySelectorAll("button")].find(x=>x.dataset.option===option&&x.dataset.value===value)?.focus();}
  else if(photo!==undefined){showPhoto(Number(photo));}
  else if(buy){
   const record={handle:item.handle,type:st.type,color:st.color,size:st.size,qty:1};
   const rows=readCart(),found=rows.find(r=>Object.keys(record).filter(k=>k!=="qty").every(k=>r[k]===record[k]));
   if(found)found.qty=Math.min(10,found.qty+1);else rows.unshift(record);
   if(!writeCart(rows)){get("#preview-cart-note").textContent="This browser could not save the preview cart.";return}
   if(buy==="now")location.assign("cart.html");else get("#preview-cart-note").innerHTML='Added to your preview cart. <a href="cart.html">View cart</a>';
  }
 });
}
function previewCart(){
 const root=get("#cpItems");if(!root)return;
 function paint(){
  const cart=readCart();
  const count=cart.reduce((sum,r)=>sum+r.qty,0);
  let total=0;
  root.innerHTML=cart.length?cart.map((r,i)=>{
    const p=find(r.handle),v=selectedVariant(p,r.type,r.color);const amount=Number(v.prices[r.type]);total+=r.qty*amount;
    return '<article class="cp-item"><a class="cp-thumb" href="'+href(p.handle)+'"><img src="'+esc(v.images[0]||p.images[0])+'" alt="'+esc(p.title)+'"></a><div class="cp-item-info"><a class="cp-item-title" href="'+href(p.handle)+'">'+esc(p.title)+'</a><p class="cp-item-var">'+esc(r.type+' · '+cap(r.color)+' · '+r.size)+'</p><div class="cp-item-actions"><div class="cp-qty"><button type="button" data-index="'+i+'" data-change="-1" aria-label="Decrease quantity">−</button><span>'+r.qty+'</span><button type="button" data-index="'+i+'" data-change="1" aria-label="Increase quantity">+</button></div><button class="cp-remove" type="button" data-index="'+i+'" data-change="remove">Remove</button></div></div><div class="cp-line-price">'+dollar(amount*r.qty)+'</div></article>';
  }).join(''):'<div class="cp-empty"><h2>Your cart is empty</h2><p>Add a design to see it here.</p><a class="btn" href="index.html#shop">Browse designs</a></div>';
  get("#cpItemCount").textContent=count+(count===1?" item":" items");
  get("#cpSubtotal").textContent=get("#cpTotal").textContent=dollar(total);
 }
 root.addEventListener("click",e=>{const b=e.target.closest("[data-change]");if(!b)return;const rows=readCart(),i=Number(b.dataset.index);if(!rows[i])return;if(b.dataset.change==="remove")rows.splice(i,1);else rows[i].qty=Math.max(1,Math.min(10,rows[i].qty+Number(b.dataset.change)));writeCart(rows);paint();});
 paint();
}
previewProduct();previewCart();
