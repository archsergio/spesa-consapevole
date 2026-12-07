
let calculationRoot = null;

const $ = id => calculationRoot
  ? (calculationRoot.id === id ? calculationRoot : calculationRoot.querySelector("#" + id))
  : document.getElementById(id);

let scannerControls = null;
let scannerReader = null;
let scannerStarting = false;
let scannerCancelled = false;
let product = null;

if ("serviceWorker" in navigator) {
  addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

$("start").onclick = startScan;
$("stop").onclick = stopScan;
$("search").onclick = () => findProduct($("barcode").value.trim());

window.addEventListener("load", () => {
  startScan();
});

$("barcode").addEventListener("keydown", e => {
  if (e.key === "Enter") findProduct($("barcode").value.trim());
});

$("portion").addEventListener("input", () => {
  if (product) showProduct(product);
});

async function startScan() {
  const msg = $("scanMsg");
  const video = $("camera");

  if (scannerStarting || scannerControls) return;

  if (!navigator.mediaDevices?.getUserMedia) {
    msg.textContent = "Fotocamera non disponibile: inserisci il codice manualmente.";
    return;
  }

  scannerStarting = true;
  scannerCancelled = false;

  $("start").disabled = true;
  $("stop").disabled = false;

  msg.textContent = "Preparazione della fotocamera...";

  let scanCompleted = false;

  try {
    const { BrowserMultiFormatReader } = await import(
      "https://esm.sh/@zxing/browser@0.2.1?bundle"
    );

    if (scannerCancelled) return;

    scannerReader = new BrowserMultiFormatReader();

    video.muted = true;
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    video.style.display = "block";

    msg.textContent = "Attendo l'accesso alla fotocamera...";

    const controls = await scannerReader.decodeFromVideoDevice(
      undefined,
      video,
      (result, error, callbackControls) => {
        if (!result || scanCompleted || scannerCancelled) return;

        const code = result.getText();

        // Accetta soltanto codici numerici compatibili con EAN/UPC.
        if (!/^\d{8,14}$/.test(code)) return;

        scanCompleted = true;

        $("barcode").value = code;

        if (callbackControls) {
          callbackControls.stop();
        }

        scannerControls = null;
        stopScan();
        findProduct(code);
      }
    );

    if (scannerCancelled || scanCompleted) {
      controls.stop();
      return;
    }

    scannerControls = controls;
    msg.textContent = "Inquadra il codice a barre.";

  } catch (e) {
    if (!scannerCancelled) {
      msg.textContent =
        "Impossibile avviare la scansione. Verifica la connessione e i permessi della fotocamera, oppure inserisci il codice manualmente.";
    }

    stopScan();

  } finally {
    scannerStarting = false;

    if (!scannerControls) {
      $("start").disabled = false;
      $("stop").disabled = true;
    }
  }
}

function stopScan() {
  scannerCancelled = true;

  if (scannerControls) {
    scannerControls.stop();
    scannerControls = null;
  }

  const video = $("camera");

  if (video.srcObject) {
    video.srcObject.getTracks().forEach(track => track.stop());
  }

  video.pause();
  video.srcObject = null;
  video.style.display = "none";

  $("start").disabled = false;
  $("stop").disabled = true;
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

// Aggiorna i due indicatori in base ai valori della porzione selezionata.
function renderTrafficLights(diabetesLight,liverLight){
 const container=$("trafficLights");
 if(!container)return;

 const card=(title,result)=>{
  const labels={
   green:result.label||(
    title==="Fegato grasso"
     ?"Verde · criteri considerati favorevoli"
     :"Verde · favorevole"
   ),
   yellow:"Giallo · attenzione",
   red:title==="Diabete tipo 2"
    ?"Rosso · carico di carboidrati elevato"
    :"Rosso · da limitare"
  };

  return `<div class="traffic-card">
   <div class="traffic-heading">
    <span class="traffic-dot ${result.color}" aria-hidden="true"></span>
    <span>${title}</span>
   </div>
   <p class="traffic-status">${labels[result.color]}</p>
   <p class="traffic-reason">${esc(result.reason)}</p>
  </div>`;
 };

 container.innerHTML=
  card("Diabete tipo 2",diabetesLight)+
  card("Fegato grasso",liverLight)+
  `<p class="traffic-note">Indicatori orientativi: non sono divieti né sostituiscono il parere del medico. La valutazione dipende anche dalla porzione e dalla frequenza.</p>`;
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
  const fields="product_name,product_name_it,brands,nutriments,ingredients_text,ingredients_text_it,ingredients_text_de,ingredients,ingredients_tags,ingredients_analysis_tags,additives_n,additives_tags,allergens,allergens_tags,traces,traces_tags,nova_group,categories_tags,quantity";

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

 // Recupera le kcal direttamente oppure le calcola dai kJ.
 const kcalDirect=value(n,["energy-kcal_100g"]);
 const energyKj=value(n,["energy-kj_100g"]);
 const kcal=kcalDirect!==null
  ?kcalDirect
  :energyKj!==null
   ?energyKj/4.184
   :null;

 const protein=value(n,["proteins_100g"]);
 const added=value(n,["added-sugars_100g"]);
 const nova=value(p,["nova_group"]);
 const alcohol=value(n,["alcohol_100g"]);

 const alcoholGrams=alcohol===null
  ?null
  :portion*alcohol/100*0.789;

 $("name").textContent=p.product_name_it||p.product_name||"Prodotto senza nome";
 $("brand").textContent=[p.brands,p.quantity].filter(Boolean).join(" · ");

 // Valori nutrizionali, compresa l'energia.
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

 // Riconoscimento delle bevande, usato anche dai semafori.
 const categories=Array.isArray(p.categories_tags)?p.categories_tags:[];

 const isDrink=categories.some(x=>{
  const tag=String(x).toLowerCase().replace(/_/g,"-");
  if(tag.includes("plant-based-foods-and-beverages"))return false;
  return /(beverage|drink|beer|lager|ale|wine|cider|spirit|vodka|whisky|whiskey|rum|gin|liqueur|sake)/i.test(tag);
 });

 // Semaforo diabete: criterio principale, carboidrati totali della porzione.
 const portionCarbs=per(carbs,portion);
 let diabetesLight;

 if(portionCarbs===null){
  diabetesLight={
   color:"yellow",
   reason:"Carboidrati non disponibili: controlla l'etichetta prima di valutare il prodotto."
  };

 }else if(portionCarbs<=5){
  diabetesLight={
   color:"green",
   ...(alcohol!==null&&alcohol>0?{label:"Verde · pochi carboidrati"}:{}),
   reason:alcohol!==null&&alcohol>0
    ?`La porzione apporta ${fmt(portionCarbs)} di carboidrati. Il valore è contenuto, ma la valutazione non considera gli effetti dell'alcol sulla salute e sul controllo glicemico.`
    :`La porzione apporta ${fmt(portionCarbs)} di carboidrati.`
  };

 }else if(portionCarbs<=15){
  diabetesLight={
   color:"yellow",
   reason:`La porzione apporta ${fmt(portionCarbs)} di carboidrati: considera la quantità nel pasto.`
  };

 }else{
  diabetesLight={
   color:"red",
   reason:`La porzione apporta ${fmt(portionCarbs)} di carboidrati: apporto elevato per la quantità scelta.`
  };
 }

 // Semaforo fegato grasso.
 // Le calorie vengono mostrate, ma non determinano da sole il colore.
 const portionAdded=per(added,portion);
 const portionSat=per(sat,portion);

 let liverLight;

 if(alcohol!==null&&alcohol>0){
  liverLight={
   color:"red",
   reason:"Contiene alcol. In presenza di fegato grasso è un elemento da evitare o valutare con il medico."
  };

 }else if(isDrink&&alcohol===null){
  liverLight={
   color:"yellow",
   reason:"Gradazione alcolica non disponibile: verifica l'etichetta. Non è possibile considerarla certamente analcolica."
  };

 }else if(isDrink){

  if(portionAdded===null){
   liverLight={
    color:"yellow",
    reason:"Zuccheri aggiunti non disponibili: controlla l'etichetta e considera anche la quantità."
   };

  }else if(portionAdded>10){
   liverLight={
    color:"red",
    reason:`La porzione contiene ${fmt(portionAdded)} di zuccheri aggiunti.`
   };

  }else if(portionAdded>5){
   liverLight={
    color:"yellow",
    reason:`La porzione contiene ${fmt(portionAdded)} di zuccheri aggiunti.`
   };

  }else{
   liverLight={
    color:"green",
    reason:`La porzione contiene ${fmt(portionAdded)} di zuccheri aggiunti. Verifica comunque la quantità consumata.`
   };
  }

 }else{

  const solidRed=
   (portionAdded!==null&&portionAdded>10)||
   (portionSat!==null&&portionSat>5)||
   nova===4;

  const solidYellow=
   portionAdded===null||
   portionSat===null||
   nova===null||
   (portionAdded!==null&&portionAdded>5)||
   (portionSat!==null&&portionSat>1.5)||
   nova===3;

  if(solidRed){
   const reasons=[];

   if(portionAdded!==null&&portionAdded>10){
    reasons.push("zuccheri aggiunti oltre 10 g");
   }
   if(portionSat!==null&&portionSat>5){
    reasons.push("grassi saturi oltre 5 g");
   }
   if(nova===4){
    reasons.push("classificazione NOVA 4");
   }

   liverLight={
    color:"red",
    reason:`Elemento critico: ${reasons.join(", ")} nella valutazione della porzione.`
   };

  }else if(solidYellow){
   const reasons=[];

   if(portionAdded===null){
    reasons.push("zuccheri aggiunti non disponibili");
   }else if(portionAdded>5){
    reasons.push("zuccheri aggiunti oltre 5 g");
   }

   if(portionSat===null){
    reasons.push("grassi saturi non disponibili");
   }else if(portionSat>1.5){
    reasons.push("grassi saturi oltre 1,5 g");
   }

   if(nova===null){
    reasons.push("NOVA non disponibile");
   }else if(nova===3){
    reasons.push("prodotto NOVA 3");
   }

   liverLight={
    color:"yellow",
    reason:`Da valutare: ${reasons.join("; ")}.`
   };

  }else{
   liverLight={
    color:"green",
    reason:"I dati disponibili non evidenziano valori elevati nei criteri considerati per questa porzione."
   };
  }
 }

 renderTrafficLights(diabetesLight,liverLight);

 // Valutazione per il diabete tipo 2.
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

 // Valutazione per il fegato grasso.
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
  const novaDescriptions={
    1:"alimenti non o minimamente trasformati",
    2:"ingredienti culinari trasformati",
    3:"alimenti trasformati",
    4:"alimenti ultra-processati"
  };

  l.push(
    `Classificazione NOVA riportata dal database: gruppo ${nova} su 4 (${novaDescriptions[nova]||"grado di trasformazione non identificato"}). La classificazione può mancare o essere imprecisa.`
  );
}

 $("liver").innerHTML=l.map(x=>`<p>${esc(x)}</p>`).join("");

 // Avviso sui dati nutrizionali mancanti.
 const missing=[carbs,sugars,fiber,sat,kcal].filter(x=>x===null).length;

 $("warning").classList.toggle("hidden",missing<2);
 $("warning").textContent="Mancano diversi dati nutrizionali: le informazioni non bastano per valutare bene il prodotto. Verifica l'etichetta sulla confezione.";

 // Ingredienti e informazioni aggiuntive.
 const ingredientTextOriginal=
  p.ingredients_text_it||
  p.ingredients_text_de||
  p.ingredients_text||
  "Ingredienti non disponibili nel database.";

 let ingredientTextDisplay=ingredientTextOriginal;
 let translatedIngredients=false;

 // Traduzioni riconosciute dal tedesco all'italiano.
 // Il testo originale viene comunque conservato e mostrato.
 if(!p.ingredients_text_it){
  const germanTranslations=[
   [/Hartweizengrie(?:ß|ss)/gi,"semola di grano duro"],
   [/\bWasser\b/gi,"acqua"],
   [/\bWeizenmehl\b/gi,"farina di frumento"],
   [/\bRoggenmehl\b/gi,"farina di segale"],
   [/\bGerstenmalz\b/gi,"malto d'orzo"],
   [/\bSonnenblumenöl\b/gi,"olio di girasole"],
   [/\bOlivenöl\b/gi,"olio d'oliva"],
   [/\bZucker\b/gi,"zucchero"],
   [/\bSalz\b/gi,"sale"],
   [/\bKochsalz\b/gi,"sale"],
   [/\bHefe\b/gi,"lievito"],
   [/\bEier\b/gi,"uova"],
   [/\bVollei\b/gi,"uova intere"],
   [/\bMilch\b/gi,"latte"],
   [/\bButter\b/gi,"burro"],
   [/\bKakao\b/gi,"cacao"],
   [/\bMais\b/gi,"mais"],
   [/\bHafer\b/gi,"avena"],
   [/\bDinkel\b/gi,"farro"],
   [/\bRoggen\b/gi,"segale"]
  ];

  for(const [pattern,replacement] of germanTranslations){
   if(pattern.test(ingredientTextDisplay)){
    ingredientTextDisplay=ingredientTextDisplay.replace(pattern,replacement);
    translatedIngredients=true;
   }
  }
 }

 const ingredientTextForChecks=ingredientTextDisplay.replace(/_/g," ");

 const ingredientTextHtml=esc(ingredientTextDisplay).replace(
  /_([^_]+)_/g,
  "<strong>$1</strong>"
 );

 const additives=Array.isArray(p.additives_tags)?p.additives_tags:[];
 const allergens=Array.isArray(p.allergens_tags)?p.allergens_tags:[];
 const traces=Array.isArray(p.traces_tags)?p.traces_tags:[];
 const analysis=Array.isArray(p.ingredients_analysis_tags)?p.ingredients_analysis_tags:[];

 let ingredientHtml=
  `<p><strong>Ingredienti riportati da Open Food Facts</strong></p><p>${ingredientTextHtml}</p>`;

 if(translatedIngredients){
  ingredientHtml+=`<p><em>Traduzione automatica parziale e orientativa. Testo originale del database: ${esc(ingredientTextOriginal)}</em></p>`;
 }

 if(p.additives_n!==undefined&&p.additives_n!==null&&p.additives_n!==""){
  ingredientHtml+=`<p><strong>Numero di additivi registrati:</strong> ${Number(p.additives_n)}</p>`;
 }

 if(additives.length){
  const codes=additives.map(x=>String(x).split(":").pop().toUpperCase());
  ingredientHtml+=`<p><strong>Additivi individuati nel database:</strong> ${esc(codes.join(", "))}</p>`;

 }else if(p.additives_n!==undefined&&p.additives_n!==null&&Number(p.additives_n)===0){
  ingredientHtml+="<p>Il database non segnala additivi.</p>";

 }else{
  ingredientHtml+="<p>Informazioni sugli additivi non disponibili.</p>";
 }

 // Allergeni previsti dalla normativa europea.
 const euAllergenNames={
  "gluten":"cereali contenenti glutine",
  "wheat":"cereali contenenti glutine (grano)",
  "rye":"cereali contenenti glutine (segale)",
  "barley":"cereali contenenti glutine (orzo)",
  "oats":"cereali contenenti glutine (avena)",
  "spelt":"cereali contenenti glutine (farro)",
  "kamut":"cereali contenenti glutine (kamut)",
  "triticale":"cereali contenenti glutine (triticale)",
  "crustaceans":"crostacei",
  "eggs":"uova",
  "fish":"pesce",
  "peanuts":"arachidi",
  "soybeans":"soia",
  "milk":"latte e derivati",
  "nuts":"frutta a guscio",
  "almonds":"frutta a guscio (mandorle)",
  "hazelnuts":"frutta a guscio (nocciole)",
  "walnuts":"frutta a guscio (noci)",
  "cashews":"frutta a guscio (anacardi)",
  "pecans":"frutta a guscio (noci pecan)",
  "brazil-nuts":"frutta a guscio (noci del Brasile)",
  "pistachios":"frutta a guscio (pistacchi)",
  "macadamia-nuts":"frutta a guscio (noci macadamia)",
  "celery":"sedano",
  "mustard":"senape",
  "sesame":"sesamo",
  "sesame-seeds":"sesamo",
  "sulphur-dioxide":"anidride solforosa e solfiti",
  "sulphites":"anidride solforosa e solfiti",
  "sulfur-dioxide":"anidride solforosa e solfiti",
  "sulfur-dioxide-and-sulphites":"anidride solforosa e solfiti",
  "sulphur-dioxide-and-sulphites":"anidride solforosa e solfiti",
  "lupin":"lupini",
  "molluscs":"molluschi"
 };

 // Altre sostanze registrate nel database.
 const otherNames={
  "corn":"granturco",
  "maize":"granturco"
 };

 function cleanTag(tag){
  return String(tag).toLowerCase()
   .replace(/^[a-z]{2,3}:/,"")
   .replace(/_/g,"-");
 }

 function displayTag(tag){
  const key=cleanTag(tag);
  return euAllergenNames[key]||otherNames[key]||key.replace(/-/g," ");
 }

 const euAllergens=[];
 const otherAllergens=[];

 allergens.forEach(tag=>{
  const key=cleanTag(tag);

  if(euAllergenNames[key]){
   euAllergens.push(displayTag(tag));
  }else{
   otherAllergens.push(displayTag(tag));
  }
 });

 const uniqueEu=[...new Set(euAllergens)];
 const uniqueOther=[...new Set(otherAllergens)];

 if(uniqueEu.length){
  ingredientHtml+=`<p><strong>Allergeni UE registrati da Open Food Facts:</strong> ${esc(uniqueEu.join(", "))}</p>`;
 }else{
  ingredientHtml+="<p><strong>Allergeni UE registrati da Open Food Facts:</strong> nessun dato registrato.</p>";
 }

 // Esclude le sostanze già presenti nell'elenco degli ingredienti.
 const otherNotAlreadyListed=uniqueOther.filter(name=>{
  if(name==="granturco"){
   return !/\b(granturco|mais|corn|maize)\b/i.test(ingredientTextForChecks);
  }
  return true;
 });

 if(otherNotAlreadyListed.length){
  ingredientHtml+=`<p><strong>Altre sostanze segnalate dal database, non comprese tra i 14 gruppi di allergeni UE:</strong> ${esc(otherNotAlreadyListed.join(", "))}</p>`;
 }else{
  ingredientHtml+="<p><strong>Altre sostanze segnalate dal database:</strong> nessun'altra sostanza da segnalare.</p>";
 }

 if(traces.length){
  const traceNames=[...new Set(traces.map(displayTag))];
  ingredientHtml+=`<p><strong>Possibili tracce registrate:</strong> ${esc(traceNames.join(", "))}</p>`;
 }else{
  ingredientHtml+="<p><strong>Possibili tracce:</strong> informazione non disponibile nel database.</p>";
 }

 // Chiarimento sulla presenza dell'orzo.
 if(/\b(orzo|barley)\b/i.test(ingredientTextForChecks)){
  ingredientHtml+="<p><strong>Nota sul glutine:</strong> nell'elenco degli ingredienti compare l'orzo, sotto forma di malto d'orzo o altro ingrediente. L'orzo è un cereale che contiene glutine. La normativa UE lo comprende nella categoria dei cereali contenenti glutine: non è necessario che sull'etichetta compaia anche questa espressione come dicitura separata.</p>";
 }

 ingredientHtml+="<p><em>Le informazioni sugli allergeni e sulle tracce provengono da Open Food Facts e non equivalgono necessariamente alle diciture riportate sulla confezione. Il database può contenere dati incompleti o non aggiornati. Per verificare gli allergeni effettivamente dichiarati, controlla sempre l'etichetta del prodotto.</em></p>";

 // Analisi aggiuntive degli ingredienti.
 const analysisNames={
  "en:palm-oil-free":"Il database segnala che il prodotto non contiene olio di palma.",
  "en:vegan":"Il database classifica il prodotto come vegano.",
  "en:vegetarian":"Il database classifica il prodotto come vegetariano.",
  "en:maybe-vegan":"La classificazione vegana non è certa.",
  "en:maybe-vegetarian":"La classificazione vegetariana non è certa.",
  "en:non-vegan":"Il database non classifica il prodotto come vegano.",
  "en:non-vegetarian":"Il database non classifica il prodotto come vegetariano."
 };

 const analysisTexts=analysis.map(tag=>analysisNames[tag]).filter(Boolean);

 if(analysisTexts.length){
  ingredientHtml+=`<p><strong>Analisi degli ingredienti:</strong></p>${analysisTexts.map(x=>`<p>${esc(x)}</p>`).join("")}`;
 }

 $("ingredients").innerHTML=ingredientHtml;

 // Visualizzazione dei risultati.
 $("result").classList.remove("hidden");
 $("result").scrollIntoView({behavior:"smooth",block:"start"});

 $("nova").textContent="";
}

// Funzioni utilizzate dall'archivio per conservare e ricalcolare
// i dati originali dei prodotti senza duplicare le formule.

window.getCurrentProductSourceData = function () {
  if (!product) return null;
  return JSON.parse(JSON.stringify(product));
};

window.fetchProductSourceData = async function (barcode) {
  const code = String(barcode || "").replace(/\s/g, "");

  if (!/^\d{8,14}$/.test(code)) {
    throw new Error("Il codice a barre non è disponibile o non è valido.");
  }

  const fields = "product_name,product_name_it,brands,nutriments,ingredients_text,ingredients_text_it,ingredients_text_de,ingredients,ingredients_tags,ingredients_analysis_tags,additives_n,additives_tags,allergens,allergens_tags,traces,traces_tags,nova_group,categories_tags,quantity";

  const response = await fetch(
    `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${fields}`
  );

  if (!response.ok) {
    throw new Error("Non riesco a recuperare i dati del prodotto.");
  }

  const data = await response.json();

  if (data.status !== 1 || !data.product) {
    throw new Error("Prodotto non trovato su Open Food Facts.");
  }

  return data.product;
};

window.evaluateProductForArchive = function (sourceData, portion) {
  if (!sourceData) {
    throw new Error("Mancano i dati originali del prodotto.");
  }

  // Crea una copia temporanea della scheda, senza modificare quella visibile.
  const temporaryResult = $("result").cloneNode(true);
  const previousRoot = calculationRoot;

  try {
    calculationRoot = temporaryResult;

    $("portion").value = String(portion);

    // Ricalcola tutti i valori usando i dati originali.
    showProduct(sourceData);

    const metrics = [...$("metrics").querySelectorAll(".metric")].map(item => {
      const small = item.querySelectorAll("small");
      const bold = item.querySelector("b");

      return {
        name: small[0]?.textContent.trim() || "",
        portionValue: bold?.textContent.trim() || "",
        detail: small[1]?.textContent.trim() || ""
      };
    });

    return {
      metrics,
      trafficLights: $("trafficLights")?.innerText || "",
      diabetes: $("diabetes")?.innerText || "",
      liver: $("liver")?.innerText || "",
      ingredients: $("ingredients")?.innerText || ""
    };

  } finally {
    // Ripristina il riferimento alla pagina originale.
    calculationRoot = previousRoot;
  }
};
