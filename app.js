const $ = id => document.getElementById(id);
let stream = null, scanTimer = null, detector = null;

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}

$("startScan").addEventListener("click", startScanner);
$("stopScan").addEventListener("click", stopScanner);
$("searchBtn").addEventListener("click", () => lookup($("barcode").value.trim()));
$("barcode").addEventListener("keydown", e => { if(e.key==="Enter") lookup($("barcode").value.trim()); });

async function startScanner(){
  const video=$("camera"), msg=$("scanMsg");
  if(!("mediaDevices" in navigator) || !navigator.mediaDevices.getUserMedia){
    msg.textContent="Fotocamera non disponibile in questo browser. Inserisci il codice manualmente."; return;
  }
  if(!("BarcodeDetector" in window)){
    msg.textContent="La scansione automatica non è supportata da questo browser. Puoi inserire il codice manualmente."; return;
  }
  try{
    detector = new BarcodeDetector({formats:["ean_13","ean_8","upc_a","upc_e"]});
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});
    video.srcObject=stream; video.style.display="block"; await video.play();
    $("startScan").disabled=true; $("stopScan").disabled=false;
    msg.textContent="Inquadra il codice a barre, mantenendolo fermo al centro.";
    scanTimer=setInterval(async()=>{
      if(video.readyState<2) return;
      try{
        const codes=await detector.detect(video);
        if(codes.length && codes[0].rawValue){
          $("barcode").value=codes[0].rawValue; stopScanner(); lookup(codes[0].rawValue);
        }
      }catch(e){}
    },350);
  }catch(e){
    msg.textContent="Non riesco ad aprire la fotocamera. Controlla i permessi del browser oppure inserisci il codice manualmente.";
    stopScanner();
  }
}
function stopScanner(){
  if(scanTimer) clearInterval(scanTimer); scanTimer=null;
  if(stream) stream.getTracks().forEach(t=>t.stop()); stream=null;
  $("camera").srcObject=null; $("camera").style.display="none";
  $("startScan").disabled=false; $("stopScan").disabled=true;
}
function fmt(v, unit="g"){
  if(v===null || v===undefined || !Number.isFinite(Number(v))) return "Dato assente";
  return `${Number(v).toLocaleString("it-IT",{maximumFractionDigits:1})} ${unit}`;
}
function nval(n, keys){
  for(const k of keys){const v=n?.[k]; if(v!==undefined && v!==null && v!=="" && Number.isFinite(Number(v))) return Number(v);}
  return null;
}
async function lookup(code){
  code=String(code||"").replace(/\s/g,"");
  if(!/^\d{8,14}$/.test(code)){alert("Inserisci un codice a barre numerico valido (8–14 cifre).");return;}
  $("searchBtn").disabled=true; $("searchBtn").textContent="Cerco…";
  $("result").classList.add("hidden");
  try{
    const url=`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,product_name_it,brands,nutriments,ingredients_text,ingredients_text_it,nutriscore_grade,nova_group,quantity,categories_tags,image_front_url`;
    const res=await fetch(url,{headers:{"Accept":"application/json"}});
    if(!res.ok) throw new Error("Connessione non riuscita");
    const data=await res.json();
    if(data.status!==1 || !data.product) throw new Error("Prodotto non trovato");
    renderProduct(data.product,code);
  }catch(e){
    alert(e.message==="Prodotto non trovato" ? "Non trovo questo prodotto in Open Food Facts. Puoi controllare i dati sull'etichetta e riprovare." : "Non riesco a recuperare il prodotto. Verifica la connessione e riprova.");
  }finally{$("searchBtn").disabled=false; $("searchBtn").textContent="Cerca";}
}
function renderProduct(p,code){
  const n=p.nutriments||{};
  const carbs=nval(n,["carbohydrates_100g","carbohydrates"]);
  const sugars=nval(n,["sugars_100g","sugars"]);
  const sat=nval(n,["saturated-fat_100g","saturated-fat"]);
  const fiber=nval(n,["fiber_100g","fiber"]);
  const protein=nval(n,["proteins_100g","proteins"]);
  const energy=nval(n,["energy-kcal_100g","energy-kcal"]);
  const salt=nval(n,["salt_100g","salt"]);
  const isDrink=(p.categories_tags||[]).some(x=>/beverages|drinks|waters|soft-drinks/.test(x));
  const reasons=[]; let points=0, known=0;
  // Screening rules: transparent, conservative and explicitly non-clinical.
  function assess(v, thresholds, label){
    if(v===null) {reasons.push(`${label}: dato non disponibile.`);return;}
    known++;
    const [good,mid]=thresholds;
    if(v<=good){points+=2; reasons.push(`${label}: ${fmt(v)} per 100 g/ml, valore relativamente contenuto.`);}
    else if(v<=mid){points+=1; reasons.push(`${label}: ${fmt(v)} per 100 g/ml, da considerare nella scelta e nella porzione.`);}
    else {points-=1; reasons.push(`${label}: ${fmt(v)} per 100 g/ml, valore elevato rispetto ai criteri orientativi dell'app.`);}
  }
  assess(carbs,isDrink?[2,5]:[10,20],"Carboidrati");
  assess(sugars,isDrink?[2,5]:[5,10],"Zuccheri");
  assess(sat,[1.5,5],"Grassi saturi");
  if(fiber===null){reasons.push("Fibre: dato non disponibile.");}
  else if(fiber>=6){known++;points+=2;reasons.push(`Fibre: ${fmt(fiber)} per 100 g, contenuto interessante.`);}
  else if(fiber>=3){known++;points+=1;reasons.push(`Fibre: ${fmt(fiber)} per 100 g, contenuto intermedio.`);}
  else {known++;points-=1;reasons.push(`Fibre: ${fmt(fiber)} per 100 g, contenuto basso.`);}
  // energy is a contextual flag, not a stand-alone veto
  if(energy!==null && energy>400){reasons.push(`Energia: ${fmt(energy,"kcal")} per 100 g, alimento molto energetico; la porzione conta.`);}
  if(protein!==null) reasons.push(`Proteine: ${fmt(protein)} per 100 g.`);
  if(salt!==null && salt>1.5) reasons.push(`Sale: ${fmt(salt)} per 100 g, valore elevato.`);
  if(sugars!==null && sugars>10) reasons.push("Gli zuccheri sono elevati: controlla anche la lista ingredienti per individuare zuccheri aggiunti.");
  if(carbs!==null && carbs>20) reasons.push("I carboidrati totali possono incidere sulla glicemia: considera la quantità che mangerai, non soltanto gli zuccheri.");
  const name=p.product_name_it||p.product_name||"Prodotto senza nome";
  $("productName").textContent=name;
  $("brand").textContent=[p.brands,p.quantity,`Codice ${code}`].filter(Boolean).join(" · ");
  $("nutrients").innerHTML=[
    ["Carboidrati",fmt(carbs)],["di cui zuccheri",fmt(sugars)],["Fibre",fmt(fiber)],["Grassi saturi",fmt(sat)],["Proteine",fmt(protein)],["Energia",fmt(energy,"kcal")]
  ].map(([k,v])=>`<div><span class="muted">${k}</span><b>${v}</b><span class="muted">per 100 g/ml</span></div>`).join("");
  $("reasons").innerHTML=reasons.map(x=>`<li>${escapeHtml(x)}</li>`).join("");
  const missing=[carbs,sugars,sat,fiber].filter(x=>x===null).length;
  const box=$("dataWarning");
  if(missing>=2){box.textContent="Attenzione: mancano diversi dati nutrizionali. Il giudizio è poco affidabile; verifica la tabella sulla confezione.";box.classList.remove("hidden");}
  else {box.classList.add("hidden");}
  const grade=$("grade"), tags=$("verdictTags");
  grade.className="grade"; tags.innerHTML="";
  if(known<3){grade.classList.add("gray");grade.textContent="?";$("summary").textContent="Dati insufficienti per formulare un giudizio attendibile.";}
  else if(points>=4){grade.classList.add("green");grade.textContent="✓";$("summary").textContent="Profilo relativamente favorevole secondo i criteri orientativi dell'app. Controlla comunque porzione e composizione del pasto.";}
  else if(points>=1){grade.classList.add("yellow");grade.textContent="!";$("summary").textContent="Prodotto da valutare: alcuni valori richiedono attenzione, soprattutto in base alla porzione e alla frequenza.";}
  else {grade.classList.add("red");grade.textContent="×";$("summary").textContent="Profilo nutrizionale poco favorevole secondo i criteri orientativi dell'app. Può essere utile confrontarlo con un'alternativa.";}
  $("ingredients").textContent=(p.ingredients_text_it||p.ingredients_text) ? "Ingredienti: "+(p.ingredients_text_it||p.ingredients_text) : "Lista ingredienti non disponibile nel database.";
  $("result").classList.remove("hidden");
  $("result").scrollIntoView({behavior:"smooth",block:"start"});
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
