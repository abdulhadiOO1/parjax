(async()=>{
  await getProducts(); // loads categories from the sheet
  const ref=new URLSearchParams(location.search).get("ref")||"";
  $("#qcat").innerHTML='<option value="">Select</option>'+CONFIG.CATS.map(c=>`<option>${esc(c)}</option>`).join("")+"<option>Other</option>";
  if(ref){$("#rf").hidden=false;$("#rf").textContent="Product reference: "+ref}
  $("#qcat").addEventListener("change",e=>{$("#qsub").innerHTML='<option value="">Select</option>'+(CONFIG.CATEGORY_SUBCATS[e.target.value]||[]).concat("Other").map(s=>`<option>${esc(s)}</option>`).join("")});
  const waText=d=>`Custom quote request\n${d.name}${d.company?" ("+d.company+")":""}\n${d.category} - ${d.garment} (${d.gender})\nQuantity: ${d.quantity}${d.fabric?"\nFabric: "+d.fabric:""}${d.custom?"\nCustomization: "+d.custom:""}${d.sizes?"\nSizes: "+d.sizes:""}${d.colors?"\nColors: "+d.colors:""}\nCountry: ${d.country}\nEmail: ${d.email}${d.link?"\nDesign: "+d.link:""}${ref?"\nReference: "+ref:""}`;
  $("#qwa").addEventListener("click",()=>{if(!$("#qf").reportValidity())return;const f=new FormData($("#qf"));const d=Object.fromEntries(f);d.custom=f.getAll("custom").join(", ");
    fetch(CONFIG.API,{method:"POST",keepalive:true,headers:{"Content-Type":"text/plain"},body:JSON.stringify({...d,type:"quote",ref,notes:"[WhatsApp button] "+(d.notes||"")})}).catch(()=>{});
    window.open(`https://wa.me/${CONFIG.WA}?text=${enc(waText(d))}`,"_blank")});
  $("#qf").addEventListener("submit",async e=>{
    e.preventDefault();const f=new FormData(e.target),b=$("#qs");b.disabled=true;b.textContent="Sending...";
    const d={...Object.fromEntries(f),type:"quote",custom:f.getAll("custom").join(", "),ref};
    try{
      if(CONFIG.API&&!CONFIG.API.includes("PASTE")){const r=await(await fetch(CONFIG.API,{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify(d)})).json();if(!r.ok)throw new Error(r.error||"")}
    }catch(err){b.disabled=false;b.textContent="Send quote request";return alert(err.message&&!(err instanceof TypeError)&&!(err instanceof SyntaxError)?err.message:"Could not send your request. Check your internet and try again, or message us on WhatsApp.")}
    $("#qm").textContent=`Thank you, ${d.name}. We will contact you on ${d.email} or ${d.phone} with your quote.`;
    const msg=waText(d);
    $("#qw").href=`https://wa.me/${CONFIG.WA}?text=${enc(msg)}`;
    $("#qf").hidden=true;$(".qp h1").hidden=true;$(".lead").hidden=true;$("#rf").hidden=true;$("#qok").hidden=false;scrollTo(0,0);
  });
})();
