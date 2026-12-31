#!/usr/bin/env node
// Builds a real, search-engine-readable HTML page for every active product, plus sitemap.xml.
// Usage (Node 18+):   node build.js        (run again whenever you add or change products)
// Set CONFIG.SITE in js/config.js to your live address first (or run:  SITE=https://yourdomain.com node build.js)
const fs=require("fs"),path=require("path");
const root=__dirname,rd=f=>fs.readFileSync(path.join(root,f),"utf8"),wr=(f,s)=>fs.writeFileSync(path.join(root,f),s);
const CONFIG=new Function(rd("js/config.js")+";return CONFIG")();
const API=process.env.API||CONFIG.API,SITE=(process.env.SITE||CONFIG.SITE||"").replace(/\/+$/,"");
const CORE=new Set(["index.html","products.html","product-detail.html","quote.html"]);
const h=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const slug=s=>String(s).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
const num=v=>v!==""&&v!=null&&!isNaN(v);
const money=p=>num(p)?CONFIG.CUR+Number(p).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2}):"Price on request";
const jsonSafe=o=>JSON.stringify(o).replace(/</g,"\\u003c");
(async()=>{
  if(!API||API.includes("PASTE")){console.error("Set CONFIG.API in js/config.js first.");process.exit(1)}
  if(!SITE)console.warn("Warning: CONFIG.SITE is empty. Canonical links and sitemap will use YOUR-DOMAIN.com. Set it and run again before publishing.");
  const raw=await(await fetch(API)).json(),list=Array.isArray(raw)?raw:raw.products||[];
  const base=SITE||"https://YOUR-DOMAIN.com";
  // remove pages from the previous build
  try{const old=JSON.parse((rd("js/built.js").match(/\{[\s\S]*\}/)||["{}"])[0]);Object.values(old).forEach(f=>{if(!CORE.has(f))fs.rmSync(path.join(root,f),{force:true})})}catch(e){}
  const tpl=rd("product-detail.html"),map={},used=new Set(),urls=[];
  for(const r of list){
    const id=String(r.id).trim(),name=String(r.name||""),imgs=[r.img1,r.img2,r.img3].filter(Boolean);
    const tiers=[1,2,3,4].map(i=>({q:r["q"+i],p:r["p"+i]})).filter(t=>num(t.q)&&num(t.p)&&+t.q>0).map(t=>({q:+t.q,p:+t.p})).sort((a,b)=>a.q-b.q);
    let file=`${slug(name)||"product"}-${slug(id)||"item"}.html`;
    if(CORE.has(file)||used.has(file))file="item-"+file;used.add(file);map[id]=file;
    const desc=String(r.desc||`${name}: ${r.gen} ${r.category}${r.subcat?" ("+r.subcat+")":""} by Parjax International. Wholesale and bulk orders, worldwide export.`).replace(/\s+/g," ").slice(0,155);
    const title=`${name} | ${r.category} | Parjax International`,url=`${base}/${file}`;
    const prices=tiers.map(t=>t.p);
    const offers=tiers.length?{"@type":"AggregateOffer",priceCurrency:CONFIG.CUR_CODE,lowPrice:String(Math.min(...prices)),highPrice:String(Math.max(...prices)),offerCount:tiers.length,availability:"https://schema.org/InStock"}:(num(r.price)?{"@type":"Offer",priceCurrency:CONFIG.CUR_CODE,price:String(r.price),availability:"https://schema.org/InStock",url}:null);
    const q=new URLSearchParams({cat:r.category,gen:r.gen}).toString();
    const ld={"@context":"https://schema.org","@graph":[{"@type":"Product",name,sku:id,category:r.category,description:desc,brand:{"@type":"Brand",name:"Parjax International"},...(imgs.length?{image:imgs}:{}),...(offers?{offers}:{})},{"@type":"BreadcrumbList",itemListElement:[["Home",`${base}/index.html`],[r.category,`${base}/products.html?${q}`],[name,url]].map((c,i)=>({"@type":"ListItem",position:i+1,name:c[0],item:c[1]}))}]};
    const og=/^https?:/.test(imgs[0]||"")?imgs[0]:`${base}/images/logo.png`;
    const pre=`<div class="pd" id="pd"><div class="in"><p class="tag">${h(r.gen)} · ${h(r.category)}${r.subcat?" · "+h(r.subcat):""}</p><h1>${h(name)}</h1><p class="pp">${tiers.length?"From "+money(tiers[0].p)+" · Minimum order "+tiers[0].q+" pieces":money(r.price)}</p><p>${h(r.desc||desc)}</p>${imgs.map(s=>`<img src="${h(s)}" alt="${h(name)}" loading="lazy">`).join("")}</div></div>`;
    let html=tpl
      .replace(/<title>[\s\S]*?<\/title>/,`<title>${h(title)}</title>`)
      .replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${h(desc)}">`)
      .replace(/<meta property="og:title" content="[^"]*">/,`<meta property="og:title" content="${h(title)}">`)
      .replace(/<meta property="og:description" content="[^"]*">/,`<meta property="og:description" content="${h(desc)}">`)
      .replace("</head>",`<link rel="canonical" href="${h(url)}"><meta property="og:url" content="${h(url)}"><meta property="og:image" content="${h(og)}"><script type="application/ld+json" data-pj>${jsonSafe(ld)}</script></head>`)
      .replace('<div class="pd" id="pd"><p class="empty">Loading product...</p></div>',pre)
      .replace('<script src="js/config.js">',`<script>window.PJ_ID=${jsonSafe(id)}</script><script src="js/config.js">`);
    wr(file,html);urls.push(url);
  }
  wr("js/built.js","const BUILT="+JSON.stringify(map)+";\n");
  const stat=["index.html","products.html","quote.html",...CONFIG.CATS.map(c=>"products.html?cat="+encodeURIComponent(c).replace(/%20/g,"+"))].map(u=>`${base}/${u}`);
  wr("sitemap.xml",`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...stat,...urls].map(u=>`  <url><loc>${h(u)}</loc></url>`).join("\n")}\n</urlset>\n`);
  wr("robots.txt",`User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`);
  console.log(`Built ${list.length} product page(s). Upload everything (including the new .html files, js/built.js and sitemap.xml) to your host.`);
})().catch(e=>{console.error("Build failed:",e.message);process.exit(1)});
