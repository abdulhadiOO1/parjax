(async()=>{
  const P=await getProducts();
  const categories=CONFIG.CATS,pics=CONFIG.CAT_IMG||{};
  const labels={"Sports Wear":"Sportswear","Fight Wear":"Fightwear","Street Wear":"Streetwear","Casual Wear":"Casual Wear","Jackets":"Jackets","Gloves":"Gloves"};
  const fallback={
    "Sports Wear":"Team uniforms, cycling, tracksuits and training wear",
    "Fight Wear":"Boxing, MMA and martial arts apparel",
    "Street Wear":"Oversized tees, hoodies, joggers and more",
    "Casual Wear":"Polo shirts, casual tees, shorts and trousers",
    "Jackets":"Sports, track, windbreaker, bomber and varsity jackets",
    "Gloves":"Boxing, MMA, fitness, cycling and sports gloves"
  };
  const imageFor=c=>P.find(p=>p.category===c&&p.images&&p.images[0]);
  $("#cg").innerHTML=categories.map((c,i)=>{
    const p=imageFor(c);
    return `<a class="ct" href="categories.html?cat=${enc(c)}" aria-label="Explore ${esc(labels[c]||c)}">
      ${pics[c]||p?`<img loading="lazy" src="${esc(pics[c]||p.images[0])}" alt="${esc(labels[c]||c)} collection">`:''}
      <span class="ct-index">${String(i+1).padStart(2,"0")}</span><div class="ct-copy"><strong>${esc(labels[c]||c)}</strong><small>${esc(fallback[c]||'Custom apparel for wholesale orders')}</small><b class="ct-link">Explore collection&nbsp; ↗</b></div>
    </a>`;
  }).join("");
})();
