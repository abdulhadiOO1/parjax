(async()=>{
  const P=await getProducts(),id=window.PJ_ID||new URLSearchParams(location.search).get("id"),p=P.find(x=>x.id===id),box=$("#pd");
  if(!p){box.innerHTML='<p class="empty">Product not found. <a href="products.html"><u>Back to all products</u></a></p>';return}
  setMeta(`${p.name} | ${p.category} | Parjax International`,(p.desc||`${p.name}: custom ${p.category} by Parjax International. Wholesale and bulk orders, worldwide export.`).replace(/\s+/g," ").slice(0,155));
  const msg=()=>"Hi Parjax, I am interested in "+p.name+" (ID "+p.id+")"+(color?", color "+color:"")+(size?", size "+size:"")+".";
  let color="",size="";
  $("#bc").innerHTML=`<a href="index.html">Home</a><i>›</i><a href="${link({cat:p.category})}">${esc(p.category)}</a><i>›</i>`+(p.subcat?`<a href="${link({cat:p.category,sub:p.subcat})}">${esc(p.subcat)}</a><i>›</i>`:"")+`<b>${esc(p.name)}</b>`;
  box.innerHTML=`<div class="gal"><div class="gw"><div class="gm" id="gm"></div><span class="gc" id="gc" hidden></span></div><div class="gt" id="gt"></div></div>
  <div class="in"><p class="tag">${esc(p.gen)} · ${esc(p.category)}${p.subcat?" · "+esc(p.subcat):""}</p><h1>${esc(p.name)}</h1><p class="pid">Product ID: ${esc(p.id)}</p>
    ${p.colors.length?`<h4>Color</h4><div class="cw" id="cw">${p.colors.map((c,i)=>`<button type="button" class="sw" data-ci="${i}">${c.i?`<img src="${esc(c.i)}" alt="${esc(c.n)}">`:`<span>${esc(c.n)}</span>`}<em>${esc(c.n)}</em></button>`).join("")}</div>`:""}
    <h4>Sizes</h4><div class="sizes" id="sz">${p.sizes.map(s=>`<button type="button">${esc(s)}</button>`).join("")}</div>
    <p class="mn">All sizes can be made. Ask us for bigger or custom sizes.</p>
    <button class="btn" id="di" type="button">Send inquiry</button>
    <a class="wb2" id="wb" target="_blank" rel="noopener">💬 Chat on WhatsApp</a>
    <a class="qb" href="quote.html?ref=${enc(p.name+" ("+p.id+")")}">Need a custom design? Request a custom quote ›</a>
    ${p.desc?`<div class="ds">${esc(p.desc).replace(/\n/g,"<br>")}</div>`:""}
    <ul class="hl"><li>Factory-direct manufacturing</li><li>Custom branding and labels on request</li><li>Worldwide export</li></ul>
    <details><summary>Shipping and export</summary><p>We ship worldwide. Shipping method and delivery time are confirmed with your quote.</p></details></div>`;
  document.body.insertAdjacentHTML("beforeend",`<div class="sb2"><button class="btn" id="a2" type="button">Send inquiry</button></div>
  <aside class="drawer vd" id="iq"><div class="dh"><h3>Send an inquiry</h3><button class="x" aria-label="Close">✕</button></div>
    <form class="iqf" id="iqf"><div class="db"><input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="sm2" id="isum"></div>
      <label>Full name *<input name="name" required autocomplete="name"></label><label>Company<input name="company" autocomplete="organization"></label>
      <label>Phone / WhatsApp *<input name="phone" type="tel" required autocomplete="tel"></label><label>Email *<input name="email" type="email" required autocomplete="email"></label>
      <label>Country *<input name="country" required autocomplete="country-name"></label><label>Message<textarea name="message" rows="4" placeholder="Tell us about your order, branding and delivery"></textarea></label></div>
      <div class="df"><button class="btn" id="isb">Send inquiry</button></div></form>
    <div class="db" id="iqok" hidden><h3 class="ty">Inquiry sent</h3><p id="iqm"></p><a class="btn" id="iqw" target="_blank" rel="noopener">Continue on WhatsApp</a></div></aside>`);
  const gm=$("#gm"),gt=$("#gt"),gc=$("#gc");let cur=[];
  function gallery(list){
    cur=list.length?list:[""];
    gm.innerHTML=cur.map(s=>s?`<img src="${esc(s)}" alt="${esc(p.name)}">`:`<div class="noimg">PARJAX</div>`).join("");gm.scrollLeft=0;
    gt.innerHTML=cur.length>1?cur.map((s,i)=>`<button type="button" class="${i?"":"on"}" aria-label="Photo ${i+1}"><img src="${esc(s)}" alt=""></button>`).join(""):"";
    gc.hidden=cur.length<2;gc.textContent=`1 / ${cur.length}`;
  }
  gt.addEventListener("click",e=>{const b=e.target.closest("button");if(b)gm.scrollTo({left:[...gt.children].indexOf(b)*gm.clientWidth,behavior:"smooth"})});
  gm.addEventListener("scroll",()=>{const i=Math.round(gm.scrollLeft/gm.clientWidth);[...gt.children].forEach((b,k)=>b.classList.toggle("on",k===i));gc.textContent=`${i+1} / ${cur.length}`},{passive:true});
  gallery(p.images);
  const wa=()=>$("#wb").href=`https://wa.me/${CONFIG.WA}?text=${enc(msg())}`;wa();
  $$("#cw .sw").forEach(b=>b.onclick=()=>{const c=p.colors[+b.dataset.ci];color=c.n;$$("#cw .sw").forEach(x=>x.classList.toggle("on",x===b));gallery(c.imgs.length?c.imgs:p.images);wa()});
  $$("#sz button").forEach(b=>b.onclick=()=>{size=size===b.textContent?"":b.textContent;$$("#sz button").forEach(x=>x.classList.toggle("on",x.textContent===size));wa()});
  const inquiry=()=>{$("#isum").innerHTML=`<b>${esc(p.name)}</b><small>Product ID ${esc(p.id)}${color?" · "+esc(color):""}${size?" · Size "+esc(size):""}</small>`;$("#iqf").hidden=false;$("#iqok").hidden=true;openD("iq")};
  $("#di").onclick=inquiry;$("#a2").onclick=inquiry;
  $("#iqf").addEventListener("submit",async e=>{
    e.preventDefault();const form=e.target,b=$("#isb");b.disabled=true;b.textContent="Sending...";
    const d={...Object.fromEntries(new FormData(form)),type:"inquiry",productId:p.id,productName:p.name,color,size};
    const no=m=>{b.disabled=false;b.textContent="Send inquiry";alert(m||"Could not send your inquiry. Check your internet and try again, or message us on WhatsApp.")};
    try{const r=await(await fetch(CONFIG.API,{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify(d)})).json();if(!r.ok)return no(r.error)}catch(err){return no()}
    $("#iqm").textContent=`Thank you, ${d.name}. We will contact you on ${d.email} or ${d.phone} soon.`;
    $("#iqw").href=`https://wa.me/${CONFIG.WA}?text=${enc(msg()+" From: "+d.name)}`;
    form.hidden=true;$("#iqok").hidden=false;b.disabled=false;b.textContent="Send inquiry";form.reset();
  });
  const R=P.filter(x=>x.category===p.category&&x.id!==p.id).slice(0,4);
  if(R.length){$("#rel").hidden=false;$("#rg").innerHTML=R.map(card).join("")}
})();
