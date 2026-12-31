/* Everything here comes from the Google Sheet. Empty tabs keep what is already in the website. */
function safeUrl(u){u=String(u||"").trim();return /^(https?:\/\/|images\/|[\w-]+\.html)/i.test(u)?u:""}
let PJ_DONE=false;
function applyCms(c){
  if(PJ_DONE)return;PJ_DONE=true;
  try{localStorage.setItem("pj_brand",JSON.stringify(c.settings||{}))}catch(e){}
  const cats=(c.categories||[]).filter(x=>x.Name),main=cats.filter(x=>!x.Parent);
  if(main.length){
    CONFIG.CATS=main.map(x=>String(x.Name));CONFIG.CATEGORY_SUBCATS={};CONFIG.CAT_IMG={};CONFIG.SUB_IMG={};
    main.forEach(m=>{const kids=cats.filter(x=>x.Parent===m.Name);CONFIG.CATEGORY_SUBCATS[m.Name]=kids.map(x=>String(x.Name));CONFIG.CAT_IMG[m.Name]=safeUrl(m["Image URL"]);kids.forEach(k=>CONFIG.SUB_IMG[m.Name+"|"+k.Name]=safeUrl(k["Image URL"]))});
  }
  const s=c.settings||{},wa=String(s.whatsapp||"").replace(/\D/g,"");
  if(wa)CONFIG.WA=wa;
  if(s.contactEmail)CONFIG.EMAIL=String(s.contactEmail).trim();
  if(safeUrl(s.clickLogoUrl))CONFIG.CLICK_LOGO=safeUrl(s.clickLogoUrl);
  const run=()=>{paintSettings(s);paintFaqs(c.faqs||[]);paintBanners(c.banners||[]);if(main.length)paintMarquee();paintTexts(c.texts||[])};
  document.readyState==="loading"?addEventListener("DOMContentLoaded",run):setTimeout(run);
}
function paintSettings(s){
  const ff=String(s.fontFamily||"").trim();
  if(/^[A-Za-z0-9 ]{2,40}$/.test(ff)){const l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family="+ff.replace(/ /g,"+")+"&display=swap";const st=document.createElement("style");st.textContent=`body,h1,h2,h3,h4,legend{font-family:"${ff}",sans-serif!important}`;document.head.append(l,st)}
  $$('a[href*="wa.me/"]').forEach(a=>a.href=a.href.replace(/wa\.me\/\d+/,"wa.me/"+CONFIG.WA));
  $$('a[href^="mailto:"]').forEach(a=>{a.href="mailto:"+CONFIG.EMAIL;if(a.textContent.includes("@"))a.textContent=CONFIG.EMAIL});
  const social={facebook:"facebook.com",instagram:"instagram.com",linkedin:"linkedin.com",tiktok:"tiktok.com",x:"//x.com",threads:"threads.com"};
  for(const k in social){const u=safeUrl(s[k]);if(u)$$('.footer-social a[href*="'+social[k]+'"]').forEach(a=>a.href=u)}
  const logo=safeUrl(s.logoUrl);if(logo)$$(".logo img,.footer-logo").forEach(i=>i.src=logo);
  const cert=safeUrl(s.certificateImage);if(cert)$$(".cert img").forEach(i=>i.src=cert);
  const hero=$(".hero"),bg=safeUrl(s.heroImage);
  if(hero&&bg)hero.style.background='linear-gradient(90deg,#000d,#0006),url("'+bg.replace(/["\\]/g,"")+'") center/cover';
  if(/^#[0-9a-f]{6}$/i.test(s.themeColor||""))document.documentElement.style.setProperty("--k",s.themeColor);
  const parts={showMovingStrip:".mq",showCategories:"#collections",showAbout:"#about",showWhy:"#why",showFaqs:"#faqs",showQuoteBox:".cta2",showSocial:".footer-social",showPayments:".footer-payments",showLanguage:".language-picker",showTopBar:".bar"};
  for(const k in parts)if(String(s[k]).toLowerCase()==="no")$$(parts[k]).forEach(e=>e.style.display="none");
  const pay=String(s.paymentMethods||"").split(",").map(x=>x.trim()).filter(Boolean),list=$(".footer-payment-list");
  if(list&&pay.length)list.innerHTML=pay.map(x=>"<span><i>"+esc(x[0])+"</i>"+esc(x)+"</span>").join("");
}
function paintMarquee(){
  const t=$(".mq-track");if(!t)return;
  const one=CONFIG.CATS.map(c=>'<a href="products.html?cat='+enc(c)+'">'+esc(c)+"</a><span>/</span>").join("");
  t.innerHTML=one+one;
}
function paintFaqs(faqs){
  const list=faqs.filter(f=>f.Question);if(!list.length)return;
  const html=open=>list.map((f,i)=>"<details"+(i<open?" open":"")+"><summary>"+esc(f.Question)+"</summary><p>"+esc(f.Answer)+"</p></details>").join("");
  const home=$("#faqs .fq"),page=location.pathname.includes("faq")&&$("main.doc");
  if(home){$$("details",home).forEach(d=>d.remove());home.insertAdjacentHTML("beforeend",html(3))}
  if(page){$$("details",page).forEach(d=>d.remove());page.insertAdjacentHTML("beforeend",html(0))}
}
function paintBanners(banners){
  const hero=$(".hero"),list=banners.filter(b=>safeUrl(b["Image URL"]));
  if(!hero||!list.length||$("#banners"))return;
  hero.insertAdjacentHTML("beforebegin",'<section id="banners" class="bn">'+list.map(b=>{
    const u=safeUrl(b["Button URL"]);
    return '<div class="bs"><img src="'+esc(safeUrl(b["Image URL"]))+'" alt="'+esc(b.Title||"Parjax banner")+'"><div>'+(b.Title?"<h2>"+esc(b.Title)+"</h2>":"")+(b.Subtitle?"<p>"+esc(b.Subtitle)+"</p>":"")+(u?'<a class="btn" href="'+esc(u)+'">'+esc(b["Button Text"]||"View")+"</a>":"")+"</div></div>"}).join("")+"</section>");
  const box=$("#banners");
  if(list.length>1)setInterval(()=>box.scrollTo({left:box.scrollLeft+10>=box.scrollWidth-box.clientWidth?0:box.scrollLeft+box.clientWidth,behavior:"smooth"}),4000);
}
/* any wording of the website can be replaced from the Texts tab */
function paintTexts(pairs){
  if(!pairs.length)return;
  const map=new Map(pairs),done=new WeakSet();
  const walk=root=>{const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){
    if(done.has(n)||/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName))continue;const t=n.nodeValue.trim();
    if(map.has(t)){done.add(n);n.nodeValue=n.nodeValue.replace(t,()=>map.get(t))}}};
  walk(document.body);
  new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(n=>walk(n.nodeType===3?n.parentNode:n)))).observe(document.body,{childList:true,subtree:true});
}
