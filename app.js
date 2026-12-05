
const $=id=>document.getElementById(id);
let stream=null,timer=null,detector=null,product=null;

if("serviceWorker"in navigator){
 addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}

$("start").onclick=startScan;
$("stop").onclick=stopScan;
$("search").onclick=()=>findProduct($("barcode").value.trim());

$("barcode").addEventListener("keydown",e=>{
 if(e.key==="Enter")findProduct($("barcode").value.trim());
});

$("portion").addEventListener("input",()=>{
 if(product)showProduct(product);
});

async function startScan(){
 const msg=$("scanMsg"),video=$("camera");

 if(!navigator.mediaDevices?.getUserMedia){
  msg.textContent="Fotocamera non disponibile: inserisci il codice manualmente.";
  return;
 }

 if(!("BarcodeDetector"in window)){
  msg.textContent="Questo browser non supporta la scansione automatica. Inserisci il codice manualmente.";
  return;
 }

 try{
  detector=new BarcodeDetector({formats:["ean_13","ean_8","upc_a","upc_e"]});
  stream=await navigator.mediaDevices.getUserMedia({
   video:{facingMode:{ideal:"environment"}},
   audio:false
  });

  video.srcObject=stream;
  video.style.display="block";
  await video.play();

  $("start").disabled=true;
  $("stop").disabled=false;
  msg.textContent="Inquadra il codice a barre.";

  timer=setInterval(async()=>{
   if(video.readyState<2)return;

   try{
    const found=await detector.detect(video);

    if(found.length){
     const code=found[0].rawValue;
     $("barcode").value=code;
     stopScan();
     findProduct(code);
    }
   }catch(e){}
  },350);

 }catch(e){
  msg.textContent="Impossibile aprire la fotocamera. Verifica i permessi o inserisci il codice.";
  stopScan();
 }
}

function stopScan(){
 if(timer)clearInterval(timer);
 timer=null;

 if(stream)stream.getTracks().forEach(t=>t.stop());
 stream=null;

 $("camera").srcObject=null;
 $("camera").style.display="none";
 $("start").disabled=false;
 $("stop").disabled=true;
}

function value(obj,keys){
 for(const k of keys){
  const v=obj?.[k];

  if(v!==undefined&&v!==null&&v!==""&&Number.isFinite(Number(v))){
   return Number(v);
  }
 }

 return null;
}

function fmt(v,u="g"){
 return v===null
  ?"non disponibile"
  :`${v.toLocaleString("it-IT",{maximumFractionDigits:1})} ${u}`;
}

function per(v,p){
 return v===null?null:v*p/100;
}

function esc(s){
 return String(s).replace(/[&<>"']/g,c=>({
  "&":"&amp;",
  "<":"&lt;",
  ">":"&gt;",
  '"':"&quot;",
  "'":"&#39;"
 }[c]));
}

async function findProduct(code){
 code=String(code).replace(/\s/g,"");

 if(!/^\d{8,14}$/.test(code)){
  alert("Inserisci un codice numerico valido di 8–14 cifre.");
  return;
 }

 $("search").disabled=true;
 $("search").textContent="Cerco…";
 $("result").classList.add("hidden");

 try{
  const fields="product_name,product_name_it,brands,nutriments,ingredients_text,ingredients_text_it,ingredients,ingredients_tags,ingredients_analysis_tags,additives_n,additives_tags,allergens,allergens_tags,traces,traces_tags,nova_group,categories_tags,quantity";

  const r=await fetch(
   `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${fields}`
  );

  if(!r.ok)throw Error("Connessione non riuscita");

  const data=await r.json();

  if(data.status!==1||!data.product){
   throw Error("Prodotto non trovato");
  }

  product=data.product;
  $("portion").value=100;
  showProduct(product);

 }catch(e){
  alert(
   e.message==="Prodotto non trovato"
    ?"Prodotto non trovato nel database. Controlla il codice e riprova."
    :"Non riesco a recuperare il prodotto. Verifica la connessione."
  );
 }finally{
  $("search").disabled=false;
  $("search").textContent="Cerca";
 }
}

function showProduct(p){
 const n=p.nutriments||{};
 const portion=Math.max(1,Math.min(2000,Number($("portion").value)||100));

 const carbs=value(n,["carbohydrates_100g"]);
 const sugars=value(n,["sugars_100g"]);
 const fiber=value(n,["fiber_100g"]);
 const sat=value(n,["saturated-fat_100g"]);
 const kcal=value(n,["energy-kcal_100g"]);
 const protein=value(n,["proteins_100g"]);
 const added=value(n,["added-sugars_100g"]);
 const nova=value(p,["nova_group"]);
 const alcohol=value(n,["alcohol_100g"]);

 const alcoholGrams=alcohol===null
  ?null
  :portion*alcohol/100*0.789;

 $("name").textContent=p.product_name_it||p.product_name||"Prodotto senza nome";
 $("brand").textContent=[p.brands,p.quantity].filter(Boolean).join(" · ");

 const rows=[
  ["Carboidrati",carbs,"g"],
  ["di cui zuccheri",sugars,"g"],
  ["Fibre",fiber,"g"],
  ["Grassi saturi",sat,"g"],
  ["Proteine",protein,"g"],
  ["Energia",kcal,"kcal"]
 ];

 $("metrics").innerHTML=rows.map(([name,v,u])=>
  `<div class="metric">
   <small>${name}</small>
   <b>${fmt(per(v,portion),u)}</b>
   <small>per porzione · ${fmt(v,u)} / 100 g</small>
  </div>`
 ).join("");

 // Valutazione per il diabete tipo 2
 let d=[];

 d.push(carbs===null
  ?"Carboidrati totali non disponibili: controlla la tabella nutrizionale sulla confezione."
  :`La porzione scelta apporta ${fmt(per(carbs,portion))} di carboidrati totali. È il dato principale da considerare per stimare l'apporto di carboidrati del pasto.`
 );

 if(sugars!==null){
  d.push(`Di questi, ${fmt(per(sugars,portion))} sono zuccheri. Sono già inclusi nei carboidrati totali: non sommarli una seconda volta.`);
 }

 d.push(fiber===null
  ?"Il dato sulle fibre non è disponibile."
  :`La porzione apporta ${fmt(per(fiber,portion))} di fibre. In generale è utile privilegiare fonti di carboidrati ricche di fibre e poco trasformate.`
 );

 d.push("La risposta glicemica dipende anche dal pasto nel suo insieme e dalla risposta individuale.");

 $("diabetes").innerHTML=d.map(x=>`<p>${esc(x)}</p>`).join("");

 // Riconoscimento delle bevande
 const categories=Array.isArray(p.categories_tags)?p.categories_tags:[];

 const isDrink=categories.some(x=>
  /(beverage|drink|beer|lager|ale|wine|cider|spirit|vodka|whisky|whiskey|rum|gin|liqueur|sake)/i.test(x)
 );

 // Valutazione per il fegato grasso
 let l=[];

 if(alcohol!==null&&alcohol>0){

  l.push(`Gradazione alcolica: ${fmt(alcohol,"% vol")}.`);

  l.push(`La porzione scelta apporta circa ${fmt(alcoholGrams,"g")} di alcol puro.`);

  l.push("L'alcol è un elemento da considerare con particolare attenzione in presenza di fegato grasso. L'assenza di zuccheri non rende questa bevanda priva di rischi.");

  l.push("L'opportunità di consumare alcol va valutata con il medico, in base alla propria situazione.");

  if(kcal!==null){
   l.push(`Energia: ${fmt(per(kcal,portion),"kcal")} nella porzione.`);
  }

 }else if(alcohol===0){

  l.push("Il database riporta una gradazione alcolica pari a 0% vol.");

  if(sugars!==null){
   l.push(`Zuccheri totali: ${fmt(per(sugars,portion))} nella porzione.`);
  }

  if(added!==null){
   l.push(`Zuccheri aggiunti dichiarati: ${fmt(per(added,portion))} nella porzione.`);
  }else{
   l.push("Zuccheri aggiunti: dato non disponibile. Gli zuccheri totali non permettono da soli di distinguerli.");
  }

  if(kcal!==null){
   l.push(`Energia: ${fmt(per(kcal,portion),"kcal")} nella porzione.`);
  }

  l.push("Per le bevande analcoliche, considera soprattutto zuccheri, calorie e quantità consumata.");

 }else if(isDrink){

  l.push("Il contenuto di alcol non è disponibile nel database: verifica la gradazione riportata sulla confezione.");

  if(sugars!==null){
   l.push(`Zuccheri totali: ${fmt(per(sugars,portion))} nella porzione.`);
  }

  if(kcal!==null){
   l.push(`Energia: ${fmt(per(kcal,portion),"kcal")} nella porzione.`);
  }

  l.push("Non considerare una bevanda priva di dati sull'alcol come certamente analcolica.");

 }else{

  l.push(added===null
   ?"Zuccheri aggiunti: dato non disponibile. La voce zuccheri totali non permette da sola di distinguere quelli aggiunti."
   :`Zuccheri aggiunti dichiarati: ${fmt(per(added,portion))} nella porzione.`
  );

  if(sugars!==null){
   l.push(`Zuccheri totali: ${fmt(per(sugars,portion))} nella porzione.`);
  }

  if(sat!==null){
   l.push(`Grassi saturi: ${fmt(per(sat,portion))} nella porzione.`);
  }

  if(kcal!==null){
   l.push(`Energia: ${fmt(per(kcal,portion),"kcal")} nella porzione.`);
  }

  l.push("Per gli alimenti solidi, considera insieme zuccheri aggiunti (se dichiarati), grassi saturi, energia e grado di trasformazione.");
 }

 if(nova!==null){
  l.push(`Classificazione NOVA riportata dal database: gruppo ${nova} su 4. Il gruppo 4 indica alimenti ultra-processati; la classificazione può mancare o essere imprecisa.`);
 }

 $("liver").innerHTML=l.map(x=>`<p>${esc(x)}</p>`).join("");

 // Avviso sui dati nutrizionali mancanti
 const missing=[carbs,sugars,fiber,sat,kcal].filter(x=>x===null).length;

 $("warning").classList.toggle("hidden",missing<2);

 $("warning").textContent="Mancano diversi dati nutrizionali: le informazioni non bastano per valutare bene il prodotto. Verifica l'etichetta sulla confezione.";

 
 // Ingredienti e informazioni aggiuntive
 const ingredientText=p.ingredients_text_it||p.ingredients_text||"Ingredienti non disponibili nel database.";

 const additives=Array.isArray(p.additives_tags)?p.additives_tags:[];
 const allergens=Array.isArray(p.allergens_tags)?p.allergens_tags:[];
 const traces=Array.isArray(p.traces_tags)?p.traces_tags:[];
 const analysis=Array.isArray(p.ingredients_analysis_tags)?p.ingredients_analysis_tags:[];

 const allergenNames={
  milk:"latte e derivati",
  eggs:"uova",
  gluten:"cereali contenenti glutine",
  wheat:"grano",
  soybeans:"soia",
  peanuts:"arachidi",
  nuts:"frutta a guscio",
  hazelnuts:"nocciole",
  almonds:"mandorle",
  fish:"pesce",
  crustaceans:"crostacei",
  molluscs:"molluschi",
  celery:"sedano",
  mustard:"senape",
  sesame:"sesamo",
  lupin:"lupini",
  "sulphur-dioxide":"anidride solforosa e solfiti"
 };

 function translateTags(tags){
  return tags.map(tag=>{
   const name=String(tag).replace(/^[a-z]{2,3}:/,"");
   return allergenNames[name]||name.replace(/-/g," ");
  });
 }

 const analysisNames={
  "en:palm-oil-free":"Il database segnala che il prodotto non contiene olio di palma.",
  "en:vegan":"Il database classifica il prodotto come vegano.",
  "en:vegetarian":"Il database classifica il prodotto come vegetariano.",
  "en:maybe-vegan":"La classificazione vegana non è certa.",
  "en:maybe-vegetarian":"La classificazione vegetariana non è certa.",
  "en:non-vegan":"Il database non classifica il prodotto come vegano.",
  "en:non-vegetarian":"Il database non classifica il prodotto come vegetariano."
 };

 let ingredientHtml=`<p><strong>Ingredienti dichiarati</strong></p><p>${esc(ingredientText)}</p>`;

 if(Number.isFinite(Number(p.additives_n))){
  ingredientHtml+=`<p><strong>Numero di additivi registrati:</strong> ${Number(p.additives_n)}</p>`;
 }

 if(additives.length){
  const codes=additives.map(x=>String(x).split(":").pop().toUpperCase());
  ingredientHtml+=`<p><strong>Additivi individuati nel database:</strong> ${esc(codes.join(", "))}</p>`;
 }else if(p.additives_n===0){
  ingredientHtml+="<p>Il database non segnala additivi.</p>";
 }else{
  ingredientHtml+="<p>Informazioni sugli additivi non disponibili.</p>";
 }

 if(allergens.length){
  ingredientHtml+=`<p><strong>Allergeni registrati:</strong> ${esc(translateTags(allergens).join(", "))}</p>`;
 }else{
  ingredientHtml+="<p>Allergeni: nessuna informazione registrata nel database. Questo non garantisce l'assenza di allergeni.</p>";
 }

 if(traces.length){
  ingredientHtml+=`<p><strong>Possibili tracce registrate:</strong> ${esc(translateTags(traces).join(", "))}</p>`;
 }else{
  ingredientHtml+="<p>Informazioni sulle possibili tracce non disponibili.</p>";
 }

 const analysisTexts=analysis.map(tag=>analysisNames[tag]).filter(Boolean);

 if(analysisTexts.length){
  ingredientHtml+=`<p><strong>Analisi degli ingredienti:</strong></p>${analysisTexts.map(x=>`<p>${esc(x)}</p>`).join("")}`;
 }

 $("ingredients").innerHTML=ingredientHtml;


 // Visualizzazione dei risultati
 $("result").classList.remove("hidden");
 $("result").scrollIntoView({behavior:"smooth",block:"start"});

 $("nova").textContent=nova===null
  ?"Classificazione NOVA non disponibile."
  :`Gruppo NOVA: ${nova}/4.`;
}
