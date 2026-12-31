(async()=>{
  const PER=12,P=await getProducts(),q=new URLSearchParams(location.search);
  let cat=q.get("cat")||"",gen=q.get("gen")||"",sub=q.get("sub")||"",page=Math.max(1,parseInt(q.get("page"))||1);
  const qs=n=>"?"+new URLSearchParams(Object.fromEntries(Object.entries({cat,gen,sub,page:n>1?n:""}).filter(([,v])=>v)));
  const draw=()=>{
    const G=P.filter(p=>forGen(p,gen)),cats=CONFIG.CATS;
    if(cat&&!cats.includes(cat)){cat="";sub=""}
    let h=`<button class="${cat?"":"on"}" data-c="">All</button>`;
    cats.forEach(c=>{
      h+=`<button class="${c===cat&&!sub?"on":""}" data-c="${esc(c)}">${esc(c)}<small>${G.filter(p=>p.category===c).length}</small></button>`;
      if(c===cat)[...new Set(G.filter(p=>p.category===c&&p.subcat).map(p=>p.subcat))].sort().forEach(s=>h+=`<button class="sb ${s===sub?"on":""}" data-sc="${esc(s)}">${esc(s)}</button>`);
    });
    $("#sc").innerHTML=h;
    $("#ss").innerHTML=["","Men","Women"].map(g=>`<button class="${g===gen?"on":""}" data-g="${g}">${g||"All"}</button>`).join("");
    const L=G.filter(p=>(!cat||p.category===cat)&&(!sub||p.subcat===sub)),pages=Math.max(1,Math.ceil(L.length/PER));
    page=Math.min(page,pages);
    const from=(page-1)*PER,title=[gen,cat||"All products",sub].filter(Boolean).join(" · ");
    $("#pt").textContent=title;
    $("#pn").textContent=L.length?`${from+1}–${Math.min(from+PER,L.length)} of ${L.length}`:"0 items";
    setMeta(title+(page>1?" - Page "+page:"")+" | Parjax International",`Shop ${title.toLowerCase()} wholesale and bulk from Parjax International. Worldwide export.`);
    $("#pg").innerHTML=L.slice(from,from+PER).map(card).join("")||'<p class="empty">No products here yet. Try another category.</p>';
    let n="";
    if(pages>1){
      if(page>1)n+=`<a data-p="${page-1}" href="${qs(page-1)}" rel="prev">‹ Previous</a>`;
      let last=0;
      for(let i=1;i<=pages;i++)if(i===1||i===pages||Math.abs(i-page)<=1){
        if(i-last>1)n+="<span>…</span>";
        n+=`<a class="${i===page?"on":""}" data-p="${i}" href="${qs(i)}"${i===page?' aria-current="page"':""}>${i}</a>`;last=i;
      }
      if(page<pages)n+=`<a data-p="${page+1}" href="${qs(page+1)}" rel="next">Next ›</a>`;
    }
    $("#pgn").innerHTML=n;
  };
  document.addEventListener("click",e=>{
    const pn=e.target.closest("[data-p]");
    if(pn){e.preventDefault();page=+pn.dataset.p;draw();history.replaceState(null,"",qs(page));setCanon();$(".ph2").scrollIntoView({behavior:"smooth"});return}
    const c=e.target.closest("[data-c]"),g=e.target.closest("[data-g]"),s=e.target.closest("[data-sc]");
    if(c){cat=c.dataset.c;sub=""}else if(g){gen=g.dataset.g;sub=""}else if(s)sub=s.dataset.sc;else return;
    page=1;draw();history.replaceState(null,"",qs(1));setCanon();
  });
  draw();
})();
