const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const enc=encodeURIComponent;
const _B=typeof BUILT!=="undefined"?BUILT:{};
const pdUrl=id=>_B[id]||"product-detail.html?id="+enc(id);

/* ---------- products ---------- */
function getProducts(){return window._PP||(window._PP=loadP())}
async function loadP(){
  let raw={products:[],colors:{}};
  if(CONFIG.API&&!CONFIG.API.includes("PASTE"))try{
    const c=sessionStorage.getItem("pj_p6");
    raw=c?JSON.parse(c):await(await fetch(CONFIG.API)).json();
    sessionStorage.setItem("pj_p6",JSON.stringify(raw));
  }catch(e){}
  if(raw.cms)applyCms(raw.cms);
  const list=Array.isArray(raw)?raw:(raw.products||[]),cols=raw.colors||{};
  return list.map(r=>{
    const id=String(r.id).trim();
    let sizes=String(r.sizes||"").split(",").map(s=>s.trim()).filter(Boolean);
    if(!sizes.length||/all sizes|standard/i.test(sizes[0]))sizes=["XS","S","M","L","XL","2XL","3XL","4XL","5XL"];
    return {id,name:r.name,gen:r.gen||"Unisex",category:r.category,subcat:r.subcat||"",sizes,
      images:[r.img1,r.img2,r.img3].filter(Boolean),desc:r.desc||"",colors:(cols[id]||[]).filter(c=>c&&c.n).map(c=>{const imgs=(c.imgs||[]).filter(Boolean);return{n:c.n,imgs,i:imgs[0]||""}})};
  });
}
const forGen=(p,g)=>!g||p.gen===g||p.gen==="Unisex";
function card(p){
  const im=p.images.length?p.images:[""],u=esc(pdUrl(p.id));
  return `<article class="pc" data-id="${esc(p.id)}"><div class="ph">${im.map(s=>s?`<img loading="lazy" src="${esc(s)}" alt="${esc(p.name)}">`:`<div class="noimg">PARJAX</div>`).join("")}</div>
  <div class="pb"><small>${esc(p.gen)} · ${esc(p.category)}${p.subcat?" · "+esc(p.subcat):""}</small><h3><a href="${u}">${esc(p.name)}</a></h3>
  <p class="pr">All sizes · Custom made</p>
  <a class="add" href="${u}">View details</a>
  <a class="wq" target="_blank" rel="noopener" href="https://wa.me/${CONFIG.WA}?text=${enc("Hi Parjax, I am interested in "+p.name+" (ID "+p.id+").")}">💬 Ask<span class="wl"> on WhatsApp</span></a></div></article>`;
}

function openD(id){$$(".drawer").forEach(d=>d.classList.remove("on"));$("#"+id).classList.add("on");$("#ov").classList.add("on");document.body.style.overflow="hidden"}
function closeD(){$$(".drawer").forEach(d=>d.classList.remove("on"));$("#ov").classList.remove("on");document.body.style.overflow=""}

/* ---------- shell: header, drawers, footer ---------- */
(function(){
  const lk=(c,s)=>`<a href="products.html?cat=${enc(c)}&gen=${s}">${c}</a>`;void lk;
  document.body.insertAdjacentHTML("afterbegin",`
  <div class="bar"><span class="tagline">Wholesale · Bulk orders · Worldwide Export</span></div>
  <header class="hd"><a href="index.html" class="logo"><img src="images/logo-header.png" alt="Parjax International"></a>
    <nav class="nav" id="nv"><a class="t" href="index.html">Home</a><a class="t" href="about.html">About Us</a><a class="t" href="contact.html">Contact Us</a></nav>
    <div class="hr"><div class="language-picker"><label class="lang-label" for="language-search">Language</label><input id="language-search" class="lang-search" type="search" placeholder="Search language" autocomplete="off" aria-label="Search languages"><select id="site-language" class="lang-select" aria-label="Choose website language"><option value="en">English</option></select></div><a class="header-quote" href="quote.html">Request a Quote</a><button class="ico" id="mb" aria-label="Open menu">☰</button></div></header>`);
  const nocta=document.body.hasAttribute("data-nocta"),nosoc=document.body.hasAttribute("data-nosocial");
  document.body.insertAdjacentHTML("beforeend",`
  <div class="ov" id="ov"></div>
  <aside class="drawer" id="md"><div class="dh"><h3>Menu</h3><button class="x" aria-label="Close">✕</button></div><div class="db">
    <a class="ml" href="index.html">Home</a><a class="ml" href="about.html">About Us</a><a class="ml" href="contact.html">Contact Us</a><a class="ml" href="products.html">All products</a>
    <div id="mm"></div>
    <a class="ml" href="quote.html">Request a quote</a><a class="ml" href="index.html#why">Why choose us</a><a class="ml" href="faq.html">FAQs</a><a class="ml" href="privacy.html">Privacy Policy</a></div></aside>
  ${nocta?"":`<section class="cta2"><div class="wrap"><div><h2>Have a custom order request?</h2><p>Worry no more. Tell us your design, fabric and quantity and we will send you a quote.</p></div><div class="cta-btns"><a class="btn" href="quote.html">Request a quote</a><a class="btn wab" href="https://wa.me/${CONFIG.WA}?text=${enc("Hello Parjax International, I have a custom order request.")}" target="_blank" rel="noopener">WhatsApp us</a></div></div></section>`}
  <footer class="ft" id="contact"><div class="wrap"><div class="fg">
<div><a class="footer-home" href="index.html"><img src="images/logo-header.png" alt="Parjax International" class="footer-logo"></a><p>Sports wear manufacturer and exporter. Wholesale and bulk orders for men and women.</p><a href="about.html#certificate">Member, Sialkot Chamber of Commerce &amp; Industry (provisional)</a></div>
<div><h4>Company</h4><a href="about.html">About Us</a><details class="fp"><summary>Products</summary><a href="products.html">All products</a><div id="fs"></div></details><a href="faq.html">FAQs</a><a href="privacy.html">Privacy Policy</a></div>
<div><h4>Contact Us</h4><a href="https://www.google.com/maps?q=${CONFIG.MAP}" target="_blank" rel="noopener">📍 Near NADRA Office, Chawinda, Tehsil Pasrur, District Sialkot, Pakistan</a><a href="https://wa.me/${CONFIG.WA}" target="_blank" rel="noopener">WhatsApp: +92 324 6486083</a><a href="mailto:${CONFIG.EMAIL}">${CONFIG.EMAIL}</a><a href="quote.html">Request a quote</a><a href="contact.html">Contact page</a></div>
  </div><div class="footer-extras"><section class="footer-social"><h4>Social Media Links</h4><div class="footer-social-icons">
    <a href="https://wa.me/${CONFIG.WA}" target="_blank" rel="noopener"><span class="brand-icon">✆</span><b>WhatsApp</b></a>
    <a href="https://www.facebook.com/share/1AFvdJS4Pr/" target="_blank" rel="noopener" aria-label="Facebook" title="Facebook"><span class="brand-icon fb">f</span><b>Facebook</b></a>
    <a href="https://x.com/Parjax" target="_blank" rel="noopener" aria-label="X" title="X"><span class="brand-icon">𝕏</span><b>X</b></a>
    <a href="https://www.instagram.com/parjaxinternational" target="_blank" rel="noopener" aria-label="Instagram" title="Instagram"><span class="brand-icon">◎</span><b>Instagram</b></a>
    <a href="https://www.linkedin.com/in/parjax-international-934512454" target="_blank" rel="noopener" aria-label="LinkedIn" title="LinkedIn"><span class="brand-icon in">in</span><b>LinkedIn</b></a>
    <a href="https://www.tiktok.com/@parjax_international" target="_blank" rel="noopener" aria-label="TikTok" title="TikTok"><span class="brand-icon">♪</span><b>TikTok</b></a>
    <a href="https://www.threads.com/@parjaxinternational" target="_blank" rel="noopener" aria-label="Threads" title="Threads"><span class="brand-icon">@</span><b>Threads</b></a>
  </div></section><section class="footer-payments"><h4>Payment Methods</h4><div class="footer-payment-list"><span><i>W</i>Western Union</span><span><i>M</i>MoneyGram</span><span><i>R</i>Ria</span><span><i>V</i>Visa</span><span><i>▤</i>Bank Transfer</span></div></section></div><p class="cp">© ${new Date().getFullYear()} Parjax International. All rights reserved.</p></div></footer>
  <a class="wa" href="https://wa.me/${CONFIG.WA}?text=${enc("Hello Parjax International, I want to place a bulk order.")}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">💬<span>Chat on WhatsApp</span></a>`);
  const sr=$("#sr");
  if(sr&&sr.children.length){const t=setInterval(()=>{const c=sr.firstElementChild.offsetWidth+14;sr.scrollLeft+c+sr.clientWidth>=sr.scrollWidth-4?sr.scrollTo({left:0,behavior:"smooth"}):sr.scrollBy({left:c,behavior:"smooth"})},3000);
    ["touchstart","mouseenter","focusin"].forEach(ev=>sr.addEventListener(ev,()=>clearInterval(t),{passive:true}))}
  document.addEventListener("click",e=>{
    const gi=e.target.closest(".ph img");if(gi)return go(pdUrl(gi.closest(".pc").dataset.id));
    if(e.target.closest("#mb"))return openD("md");
    if(e.target.closest(".x,#ov")||e.target.closest(".drawer a"))return closeD();
  });
  document.addEventListener("keydown",e=>e.key==="Escape"&&closeD());
})();

/* ---------- menu driven by the Google Sheet ---------- */
function link(o){const q=new URLSearchParams();for(const k in o)if(o[k])q.set(k,o[k]);return "products.html?"+q}
async function buildMenu(){
  const P=await getProducts(),cats=CONFIG.CATS,subcats=CONFIG.CATEGORY_SUBCATS||{};
  const categoryLinks=cats.map(c=>`<section class="menu-category"><a class="menu-main" href="categories.html?cat=${enc(c)}">${esc(c)}</a><div class="menu-subs">${(subcats[c]||[]).map(s=>`<a href="${link({cat:c,sub:s})}">${esc(s)}</a>`).join("")}</div></section>`).join("");
  const categoryMega=`<div class="dd"><a class="t" href="products.html">Categories <i>⌄</i></a><div class="mega category-mega"><div class="category-menu-grid">${categoryLinks}</div></div></div>`;
  $("#nv").insertAdjacentHTML("beforeend",categoryMega);
  $("#mm").innerHTML=`<details><summary>Categories</summary>${cats.map(c=>`<details class="sd"><summary>${esc(c)}</summary><a href="categories.html?cat=${enc(c)}">All ${esc(c)}</a>${(subcats[c]||[]).map(s=>`<a href="${link({cat:c,sub:s})}">${esc(s)}</a>`).join("")}</details>`).join("")}</details>`+
    ["Men","Women"].filter(g=>P.some(p=>forGen(p,g))).map(g=>`<details><summary>${g}</summary>${cats.filter(c=>P.some(p=>p.category===c&&forGen(p,g))).map(c=>`<a href="${link({cat:c,gen:g})}">${esc(c)}</a>`).join("")}</details>`).join("");
  $("#fs").innerHTML=cats.map(c=>`<a href="${link({cat:c})}">${esc(c)}</a>`).join("");
}
buildMenu();


/* Google Translate: use the full language list supported by Google Translate, with search */
(function(){
  const sel=document.getElementById("site-language"),search=document.getElementById("language-search");if(!sel)return;
  const mount=document.createElement("div");mount.id="google_translate_element";mount.className="translate-hidden";document.body.appendChild(mount);
  let allOptions=[];
  function syncLanguages(){
    const combo=document.querySelector(".goog-te-combo");if(!combo||combo.options.length<2)return false;
    allOptions=[...combo.options].map(o=>({value:o.value,label:o.textContent.trim()})).filter(o=>o.value);
    const q=(search?.value||"").trim().toLocaleLowerCase();const current=sel.value;
    const matches=allOptions.filter(o=>!q||o.label.toLocaleLowerCase().includes(q));
    sel.innerHTML=matches.map(o=>`<option value="${esc(o.value)}">${esc(o.label)}</option>`).join("");
    if(matches.some(o=>o.value===current))sel.value=current;
    else if(matches.length)sel.value=matches[0].value;
    return true;
  }
  window.googleTranslateElementInit=function(){new google.translate.TranslateElement({pageLanguage:"en",autoDisplay:false},"google_translate_element");let tries=0;const timer=setInterval(()=>{tries++;if(syncLanguages()||tries>40)clearInterval(timer)},250)};
  const script=document.createElement("script");script.src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";script.async=true;document.head.appendChild(script);
  search?.addEventListener("input",()=>{const old=sel.value;if(syncLanguages()&&[...sel.options].some(o=>o.value===old))sel.value=old});
  sel.addEventListener("change",()=>{const apply=()=>{const combo=document.querySelector(".goog-te-combo");if(combo){combo.value=sel.value;combo.dispatchEvent(new Event("change"));return true}return false};if(!apply())setTimeout(apply,900)});
})();

/* ---------- SEO helpers ---------- */
function setCanon(){
  if(!location.protocol.startsWith("http"))return;
  const u=location.origin+location.pathname+location.search;
  let l=$('link[rel="canonical"]');if(!l){l=document.createElement("link");l.rel="canonical";document.head.appendChild(l)}l.href=u;
  [["og:url",u],["og:image",new URL("images/logo.png",location.href).href]].forEach(([k,v])=>{let m=$(`meta[property="${k}"]`);if(!m){m=document.createElement("meta");m.setAttribute("property",k);document.head.appendChild(m)}m.content=v});
}
function setMeta(t,d){
  document.title=t;
  const set=(sel,v)=>{let m=$(sel);if(!m){m=document.createElement("meta");const a=sel.match(/\[(\w+)="([^"]+)"\]/);m.setAttribute(a[1],a[2]);document.head.appendChild(m)}m.content=v};
  set('meta[property="og:title"]',t);
  if(d){set('meta[name="description"]',d);set('meta[property="og:description"]',d)}
}
setCanon();

/* ---------- loading screen (timing is in base.css: 1 second) ---------- */
(function(){const ld=$("#ld");if(ld)setTimeout(()=>ld.remove(),document.documentElement.classList.contains("pj-nav")?0:1100)})();
new Image().src="images/click-logo.png";

/* ---------- logo screen between pages ---------- */
function go(url){
  const o=document.createElement("div");o.id="pt-logo";const li=document.createElement("img");li.src=CONFIG.CLICK_LOGO||"images/click-logo.png";li.alt="Parjax";o.appendChild(li);
  document.body.appendChild(o);setTimeout(()=>location.href=url,350);
}
addEventListener("click",e=>{
  const a=e.target.closest("a[href]");
  if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||a.target==="_blank"||a.hasAttribute("download"))return;
  const u=new URL(a.href,location.href);
  if(u.protocol!==location.protocol||u.host!==location.host||(u.hash&&u.pathname===location.pathname&&u.search===location.search))return;
  e.preventDefault();go(a.href);
});
addEventListener("pageshow",()=>$("#pt-logo")?.remove());
