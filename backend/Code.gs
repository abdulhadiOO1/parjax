// Google Sheet backend for Parjax International.
// 1) Create a Google Sheet  2) Extensions > Apps Script, paste this file
// 3) Run setup() once (approve permissions)  4) Run testEmail() once (approve email permission)
// 5) Deploy > New deployment > Web app. Execute as: Me | Who has access: Anyone
// 6) Paste the Web App URL into js/config.js (API). After any change here: Deploy > Manage deployments > Edit > New version.
const OWNER="parjaxinternational@gmail.com"; // order and quote emails arrive here
const CATS=["Sports Wear","Street Wear","Casual Wear","Fight Wear","Fitness Wear","Bavarian Wear","Accessories"];
const PH=["ID","Name","For","Category","Sub Category","Price","Sizes","Piece 1","Price 1","Piece 2","Price 2","Piece 3","Price 3","Piece 4","Price 4","Image 1","Image 2","Image 3","Description","Active"];
const CH=["Product ID","Color","Image 1","Image 2","Image 3"];
const IH=["Inquiry ID","Date","Name","Company","Phone","Email","Country","Product ID","Product","Items (color / size / qty)","Total Pieces","Unit Price","Estimated Total","Message"];
const QH=["Quote ID","Date","Name","Company","Email","Phone","Country","Category","Garment Type","For","Quantity","Sizes","Colors","Fabric","Customization","Target Price","Needed By","Sample","Reference Link","Product Reference","Notes"];

function head(sh,cols){sh.getRange(1,1,1,cols.length).setValues([cols]).setFontWeight("bold").setBackground("#000").setFontColor("#fff");sh.setFrozenRows(1)}
function setup(){
  const ss=SpreadsheetApp.getActive(),get=n=>ss.getSheetByName(n)||ss.insertSheet(n);
  const p=get("Products");
  p.getRange("A2:Z2000").clearDataValidations();
  head(p,PH);
  p.getRange("H1").setNote("Piece 1 = quantity where tier 1 starts (your MOQ). Example: 100");
  p.getRange("I1").setNote("Price per piece from Piece 1 up to Piece 2");
  p.getRange("J1").setNote("Quantity where tier 2 starts. Example: 500");
  p.getRange("K1").setNote("Price per piece from Piece 2 up to Piece 3");
  p.getRange("L1").setNote("Quantity where tier 3 starts. Example: 1000");
  p.getRange("M1").setNote("Price per piece from Piece 3 up to Piece 4");
  p.getRange("N1").setNote("Quantity where tier 4 starts. Example: 3000");
  p.getRange("O1").setNote("Price per piece from Piece 4 onward");
  const dv=l=>SpreadsheetApp.newDataValidation().requireValueInList(l,true).setAllowInvalid(false).build();
  p.getRange("C2:C2000").setDataValidation(dv(["Men","Women"]));
  p.getRange("D2:D2000").setDataValidation(dv(CATS));
  p.getRange("T2:T2000").setDataValidation(dv(["Yes","No"]));
  const c=get("Colors");
  c.getRange("A1:Z1").clear();head(c,CH);
  c.getRange("A1").setNote("Product ID (same as the ID column in Products). Add one row per color; repeat the same ID for more colors, as many as you want.");
  c.getRange("C1").setNote("Link to a photo of this color. Add up to 3 photos per color.");
  const old=ss.getSheetByName("Orders");
  if(old&&!ss.getSheetByName("Inquiries"))old.setName("Inquiries");
  head(get("Inquiries"),IH);
  head(get("Quotes"),QH);
}
// Products columns: A ID | B Name | C For | D Category | E Sub Category | F Price | G Sizes | H-O Piece/Price 1-4 | P-R Image 1-3 | S Description | T Active
function doGet(){
  const ss=SpreadsheetApp.getActive();
  const v=ss.getSheetByName("Products").getDataRange().getValues();v.shift();
  const products=v.filter(r=>String(r[0]).trim()!==""&&String(r[19]).trim().toLowerCase()==="yes").map(r=>({
    id:String(r[0]).trim(),name:r[1],gen:r[2],category:r[3],subcat:r[4],price:r[5],sizes:String(r[6]),
    q1:r[7],p1:r[8],q2:r[9],p2:r[10],q3:r[11],p3:r[12],q4:r[13],p4:r[14],
    img1:r[15],img2:r[16],img3:r[17],desc:r[18]}));
  const colors={},cs=ss.getSheetByName("Colors");
  if(cs){
    const c=cs.getDataRange().getValues();c.shift();
    c.forEach(r=>{
      const id=String(r[0]).trim(),n=String(r[1]).trim();if(!id||!n)return;
      (colors[id]=colors[id]||[]).push({n:n,imgs:[r[2],r[3],r[4]].map(x=>String(x||"").trim()).filter(Boolean)});
    });
  }
  return ContentService.createTextOutput(JSON.stringify({products,colors})).setMimeType(ContentService.MimeType.JSON);
}
function doPost(e){
  const d=JSON.parse(e.postData.contents);
  return d.type==="quote"?saveQuote(d):saveInquiry(d);
}
function saveInquiry(d){
  const id="INQ-"+Date.now().toString().slice(-7);
  SpreadsheetApp.getActive().getSheetByName("Inquiries").appendRow([id,new Date(),d.name,d.company,d.phone,d.email,d.country,d.productId,d.productName,d.items,d.pieces,d.unit,d.total,d.message]);
  try{mail("New inquiry "+id+": "+d.productName+" from "+d.name,[["Inquiry ID",id],["Product",d.productName+" ("+d.productId+")"],["Items (color / size / qty)",d.items],["Total pieces",d.pieces],["Unit price",d.unit],["Estimated total",d.total],["Name",d.name],["Company",d.company],["Phone / WhatsApp",d.phone],["Email",d.email],["Country",d.country],["Message",d.message]],d.email)}catch(err){}
  return ContentService.createTextOutput(JSON.stringify({ok:true,id})).setMimeType(ContentService.MimeType.JSON);
}
function saveQuote(d){
  const id="QT-"+Date.now().toString().slice(-7);
  SpreadsheetApp.getActive().getSheetByName("Quotes").appendRow([id,new Date(),d.name,d.company,d.email,d.phone,d.country,d.category,d.garment,d.gender,d.quantity,d.sizes,d.colors,d.fabric,d.custom,d.target,d.needed,d.sample,d.link,d.ref,d.notes]);
  try{mail("New quote request "+id+" from "+d.name,[["Quote ID",id],["Name",d.name],["Company",d.company],["Email",d.email],["Phone / WhatsApp",d.phone],["Country",d.country],["Category",d.category],["Garment type",d.garment],["For",d.gender],["Quantity",d.quantity],["Sizes",d.sizes],["Colors",d.colors],["Fabric",d.fabric],["Customization",d.custom],["Target price",d.target],["Needed by",d.needed],["Sample needed",d.sample],["Reference link",d.link],["Product reference",d.ref],["Notes",d.notes]],d.email)}catch(err){}
  return ContentService.createTextOutput(JSON.stringify({ok:true,id})).setMimeType(ContentService.MimeType.JSON);
}
function mail(subject,rows,replyTo){
  const h=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\n/g,"<br>");
  MailApp.sendEmail({
    to:OWNER,replyTo:replyTo||OWNER,name:"Parjax Website",subject:subject,
    body:rows.map(r=>r[0]+": "+(r[1]||"-")).join("\n"),
    htmlBody:'<h2>'+h(subject)+'</h2><table cellpadding="8" style="border-collapse:collapse;font-family:Arial,sans-serif">'+rows.map(r=>'<tr><td style="border:1px solid #ddd;background:#f3f3f3"><b>'+r[0]+'</b></td><td style="border:1px solid #ddd">'+(h(r[1])||"-")+'</td></tr>').join("")+'</table>'
  });
}
// Run once from the editor to approve email permission and test.
function testEmail(){mail("Test email from Parjax website",[["Status","Email is working"]],OWNER)}
