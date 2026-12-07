const $ = id => document.getElementById(id);
const STORAGE_KEY = "spesa_consapevole_archive_v1";

let stream = null, timer = null, detector = null;
let currentProduct = null;

if ("serviceWorker" in navigator) {
  addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}

// Navigazione tra le 4 schede
const TABS = [
  ["tabScan", "viewScan"],
  ["tabArchive", "viewArchive"],
  ["tabRank", "viewRank"],
  ["tabAlt", "viewAlt"]
];

function switchTab(activeTabId) {
  TABS.forEach(([tabId, viewId]) => {
    const active = tabId === activeTabId;
    $(tabId).classList.toggle("active", active);
    $(viewId).classList.toggle("hidden", !active);
  });
  if (activeTabId === "tabArchive") renderArchive();
  if (activeTabId === "tabRank") renderRanking();
  if (activeTabId === "tabAlt") loadAlternatives();
}

TABS.forEach(([tabId]) => {
  $(tabId).onclick = () => switchTab(tabId);
});

$("start").onclick = startScan;
$("stop").onclick = stopScan;
$("search").onclick = () => findProduct($("barcode").value.trim());
$("barcode").addEventListener("keydown", e => {
  if (e.key === "Enter") findProduct($("barcode").value.trim());
});
$("portion").addEventListener("input", () => {
  if (currentProduct) renderProduct(currentProduct);
});
$("saveProduct").onclick = saveCurrentToArchive;
$("goAlt").onclick = () => switchTab("tabAlt");
$("clearArchive").onclick = () => {
  if (confirm("Vuoi cancellare tutti i prodotti salvati nell'archivio?")) {
    localStorage.removeItem(STORAGE_KEY);
    renderArchive();
  }
};

// Avvio automatico fotocamera all'apertura
window.addEventListener("load", () => {
  startScan(true);
});

async function startScan(silent = false) {
  const msg = $("scanMsg"), video = $("camera");
  if (!navigator.mediaDevices?.getUserMedia) {
    msg.textContent = "Fotocamera non disponibile: digita il codice a barre qui sotto.";
    return;
  }
  if (!("BarcodeDetector" in window)) {
    msg.textContent = "Scansione automatica non supportata da questo browser: digita il codice qui sotto.";
    return;
  }

  try {
    detector = new BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] });
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: "environment" } },
      audio: false
    });
    video.srcObject = stream;
    await video.play();
    $("start").disabled = true;
    $("stop").disabled = false;
    msg.textContent = "Inquadra il codice a barre nel riquadro.";

    timer = setInterval(async () => {
      if (video.readyState < 2) return;
      try {
        const found = await detector.detect(video);
        if (found.length) {
          const code = found[0].rawValue;
          $("barcode").value = code;
          stopScan();
          findProduct(code);
        }
      } catch (e) {}
    }, 350);
  } catch (e) {
    msg.textContent = silent
      ? "Tocca 'Avvia fotocamera' per inquadrare oppure digita il codice manualmente."
      : "Permesso fotocamera negato o non disponibile. Inserisci il codice manualmente.";
    stopScan();
  }
}

function stopScan() {
  if (timer) clearInterval(timer);
  timer = null;
  if (stream) stream.getTracks().forEach(t => t.stop());
  stream = null;
  $("camera").srcObject = null;
  $("start").disabled = false;
  $("stop").disabled = true;
}

function val(obj, keys) {
  for (const k of keys) {
    const v = obj?.[k];
    if (v !== undefined && v !== null && v !== "" && Number.isFinite(Number(v))) return Number(v);
  }
  return null;
}

function fmt(v, u = "g") {
  return v === null ? "n.d." : `${v.toLocaleString("it-IT", { maximumFractionDigits: 1 })} ${u}`;
}

function per(v, p) {
  return v === null ? null : v * p / 100;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

async function findProduct(code, savedPortion = 100) {
  code = String(code).replace(/\s/g, "");
  if (!/^\d{8,14}$/.test(code)) {
    alert("Inserisci un codice a barre valido di 8-14 cifre.");
    return;
  }

  $("search").disabled = true;
  $("search").textContent = "Cerco…";

  try {
    const fields = "code,product_name,product_name_it,brands,quantity,image_front_small_url,image_url,nutriments,ingredients_text,ingredients_text_it,ingredients_text_de,additives_tags,nova_group,categories_tags";
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${fields}`);
    if (!r.ok) throw Error("Errore rete");
    const data = await r.json();
    if (data.status !== 1 || !data.product) throw Error("Non trovato");

    currentProduct = data.product;
    currentProduct.code = code;
    $("portion").value = savedPortion;
    switchTab("tabScan");
    renderProduct(currentProduct);
  } catch (e) {
    alert(e.message === "Non trovato"
      ? "Prodotto non trovato su Open Food Facts. Controlla il codice."
      : "Connessione assente o errore nel recupero dati.");
  } finally {
    $("search").disabled = false;
    $("search").textContent = "Cerca prodotto";
  }
}

function evaluateProduct(p, portion) {
  const n = p.nutriments || {};
  const carbs = val(n, ["carbohydrates_100g"]);
  const sugars = val(n, ["sugars_100g"]);
  const fiber = val(n, ["fiber_100g"]);
  const sat = val(n, ["saturated-fat_100g"]);
  const salt = val(n, ["salt_100g"]);
  const protein = val(n, ["proteins_100g"]);
  const added = val(n, ["added-sugars_100g"]);
  const alcohol = val(n, ["alcohol_100g"]);
  const nova = val(p, ["nova_group"]);
  const kcalDirect = val(n, ["energy-kcal_100g"]);
  const energyKj = val(n, ["energy-kj_100g"]);
  const kcal = kcalDirect !== null ? kcalDirect : (energyKj !== null ? energyKj / 4.184 : null);

  const pCarbs = per(carbs, portion);
  const pSugars = per(sugars, portion);
  const pFiber = per(fiber, portion);
  const pSat = per(sat, portion);
  const pSalt = per(salt, portion);
  const pProtein = per(protein, portion);
  const pAdded = per(added, portion);

  // Semaforo Diabete tipo 2
  let dScore = 0;
  if (pCarbs !== null) {
    if (pCarbs > 15) dScore += 2;
    else if (pCarbs > 5) dScore += 1;
  }
  if (pSugars !== null) {
    if (pSugars > 10) dScore += 2;
    else if (pSugars > 4) dScore += 1;
  }
  if (pFiber !== null && pFiber >= 3.5 && dScore > 0) dScore -= 1;

  const diabetes = (pCarbs === null && pSugars === null)
    ? { color: "orange", label: "Arancione · dati mancanti", reason: "Carboidrati e zuccheri non dichiarati." }
    : dScore >= 3
      ? { color: "red", label: "Rosso · carico elevato", reason: `${fmt(pCarbs)} carboidrati e ${fmt(pSugars)} zuccheri nella porzione.` }
      : dScore >= 1
        ? { color: "orange", label: "Arancione · moderato", reason: `${fmt(pCarbs)} carboidrati, ${fmt(pSugars)} zuccheri nella porzione.` }
        : { color: "green", label: "Verde · favorevole", reason: `Solo ${fmt(pCarbs)} carboidrati e ${fmt(pSugars)} zuccheri nella porzione.` };

  // Semaforo Fegato grasso
  let liver;
  if (alcohol !== null && alcohol > 0) {
    liver = { color: "red", label: "Rosso · contiene alcol", reason: `Alcol ${fmt(alcohol, "% vol")}: da evitare con fegato grasso.` };
  } else if ((pAdded !== null && pAdded > 10) || (pSat !== null && pSat > 5) || nova === 4) {
    liver = { color: "red", label: "Rosso · da limitare", reason: "Presenza elevata di grassi saturi, zuccheri aggiunti o prodotto ultra-processato (NOVA 4)." };
  } else if ((pAdded !== null && pAdded > 5) || (pSat !== null && pSat > 1.5) || nova === 3) {
    liver = { color: "orange", label: "Arancione · attenzione", reason: "Valori intermedi di grassi saturi, zuccheri aggiunti o trasformazione." };
  } else {
    liver = { color: "green", label: "Verde · favorevole", reason: "Nessuna criticità rilevante su saturi, zuccheri aggiunti o alcol." };
  }

  // Classifica generale (Verde = Eccellente/Buono, Arancione = Mediocre, Rosso = Scarso)
  const additives = (Array.isArray(p.additives_tags) ? p.additives_tags : []).map(classifyAdditive);
  const highRiskAdd = additives.filter(a => a.risk === "high").length;

  let rankColor = "green";
  let rankText = "Eccellente / Buono";
  let rankPoints = 85;

  if (diabetes.color === "red" || liver.color === "red" || highRiskAdd > 0) {
    rankColor = "red";
    rankText = "Scarso";
    rankPoints = 25;
  } else if (diabetes.color === "orange" || liver.color === "orange" || additives.length >= 3) {
    rankColor = "orange";
    rankText = "Mediocre";
    rankPoints = 55;
  } else {
    if (pFiber !== null && pFiber >= 4) rankPoints += 10;
  }

  // Fattori positivi e negativi con scala graduata (0..100%)
  const factors = [];
  if (pSugars !== null) {
    factors.push({
      name: "Zuccheri nella porzione",
      valueText: fmt(pSugars),
      positive: pSugars <= 4,
      pct: Math.min(100, Math.round((pSugars / 15) * 100)),
      minLabel: "0 g (Ottimo)",
      midLabel: "5 g",
      maxLabel: "15+ g (Alto)",
      note: "Gli zuccheri semplici alzano rapidamente la glicemia."
    });
  }
  if (pCarbs !== null) {
    factors.push({
      name: "Carboidrati totali nella porzione",
      valueText: fmt(pCarbs),
      positive: pCarbs <= 10,
      pct: Math.min(100, Math.round((pCarbs / 30) * 100)),
      minLabel: "0 g (Basso)",
      midLabel: "15 g",
      maxLabel: "30+ g (Alto)",
      note: "Dato principale per calcolare il carico glicemico del pasto."
    });
  }
  if (pFiber !== null) {
    factors.push({
      name: "Fibre nella porzione",
      valueText: fmt(pFiber),
      positive: pFiber >= 3,
      // Per le fibre più è alto meglio è, quindi invertiamo il cursore verso il verde
      pct: Math.max(0, Math.min(100, Math.round(100 - (pFiber / 8) * 100))),
      minLabel: "8+ g (Ricco)",
      midLabel: "4 g",
      maxLabel: "0 g (Povero)",
      note: "Le fibre rallentano l'assorbimento degli zuccheri."
    });
  }
  if (pSat !== null) {
    factors.push({
      name: "Grassi saturi nella porzione",
      valueText: fmt(pSat),
      positive: pSat <= 1.5,
      pct: Math.min(100, Math.round((pSat / 6) * 100)),
      minLabel: "0 g (Ottimo)",
      midLabel: "2 g",
      maxLabel: "6+ g (Alto)",
      note: "Importante da contenere per proteggere fegato e cuore."
    });
  }
  if (pSalt !== null) {
    factors.push({
      name: "Sale nella porzione",
      valueText: fmt(pSalt),
      positive: pSalt <= 0.4,
      pct: Math.min(100, Math.round((pSalt / 1.5) * 100)),
      minLabel: "0 g",
      midLabel: "0,5 g",
      maxLabel: "1,5+ g",
      note: "Un eccesso di sale favorisce la ritenzione e la pressione alta."
    });
  }

  return {
    carbs, sugars, fiber, sat, protein, kcal,
    pCarbs, pSugars, pFiber, pSat, pProtein,
    diabetes, liver, rankColor, rankText, rankPoints,
    additives, factors
  };
}

function renderProduct(p) {
  const portion = Math.max(1, Math.min(2000, Number($("portion").value) || 100));
  const ev = evaluateProduct(p, portion);

  $("name").textContent = p.product_name_it || p.product_name || "Prodotto senza nome";
  $("brand").textContent = [p.brands, p.quantity].filter(Boolean).join(" · ");

  const imgUrl = p.image_front_small_url || p.image_url;
  if (imgUrl) {
    $("prodImg").src = imgUrl;
    $("prodImg").classList.remove("hidden");
  } else {
    $("prodImg").classList.add("hidden");
  }

  const badge = $("overallBadge");
  badge.className = `badge ${ev.rankColor}`;
  badge.innerHTML = `<span class="dot ${ev.rankColor}"></span> ${ev.rankText}`;

  $("trafficLights").innerHTML = `
    <div class="traffic-card">
      <div class="traffic-heading"><span class="dot ${ev.diabetes.color}"></span> Diabete tipo 2</div>
      <p class="traffic-status">${ev.diabetes.label}</p>
      <p class="traffic-reason">${esc(ev.diabetes.reason)}</p>
    </div>
    <div class="traffic-card">
      <div class="traffic-heading"><span class="dot ${ev.liver.color}"></span> Fegato grasso</div>
      <p class="traffic-status">${ev.liver.label}</p>
      <p class="traffic-reason">${esc(ev.liver.reason)}</p>
    </div>`;

  const rows = [
    ["Carboidrati", ev.carbs, "g"],
    ["di cui zuccheri", ev.sugars, "g"],
    ["Fibre", ev.fiber, "g"],
    ["Grassi saturi", ev.sat, "g"],
    ["Proteine", ev.protein, "g"],
    ["Energia", ev.kcal, "kcal"]
  ];
  $("metrics").innerHTML = rows.map(([label, v, u]) => `
    <div class="metric">
      <small>${label}</small>
      <b>${fmt(per(v, portion), u)}</b>
      <small>su ${portion}g · ${fmt(v, u)} / 100g</small>
    </div>`).join("");

  // Lista cliccabile elementi positivi e negativi
  $("scaleDetail").classList.add("hidden");
  $("factorList").innerHTML = ev.factors.map((f, idx) => `
    <button type="button" class="item-btn" data-fidx="${idx}">
      <span><b>${f.positive ? "Positivo" : "Negativo"}:</b> ${esc(f.name)}</span>
      <span><b>${esc(f.valueText)}</b> ▸</span>
    </button>`).join("");

  $("factorList").querySelectorAll(".item-btn").forEach(btn => {
    btn.onclick = () => {
      const f = ev.factors[Number(btn.dataset.fidx)];
      const box = $("scaleDetail");
      box.classList.remove("hidden");
      box.innerHTML = `
        <b>${esc(f.name)}: ${esc(f.valueText)} (porzione ${portion} g)</b>
        <div class="scale-bar"><div class="scale-pin" style="left:${f.pct}%"></div></div>
        <div class="scale-labels"><span>${esc(f.minLabel)}</span><span>${esc(f.midLabel)}</span><span>${esc(f.maxLabel)}</span></div>
        <p class="hint" style="margin:8px 0 0">${esc(f.note)}</p>`;
    };
  });

  // Additivi classificati
  if (!ev.additives.length) {
    $("additivesBox").innerHTML = `<p class="muted">Nessun additivo registrato nel database per questo prodotto.</p>`;
  } else {
    $("additivesBox").innerHTML = ev.additives.map(a => {
      const color = a.risk === "none" ? "green" : a.risk === "limited" ? "orange" : "red";
      return `<div class="additive-row">
        <span><b>${esc(a.code)}</b> · ${esc(a.name)}</span>
        <span class="badge ${color}">${esc(a.label)}</span>
      </div>`;
    }).join("");
  }

  $("diabetes").innerHTML = `<p><b>Carboidrati porzione:</b> ${fmt(ev.pCarbs)} (zuccheri ${fmt(ev.pSugars)}, fibre ${fmt(ev.pFiber)}). Gli zuccheri sono già inclusi nei carboidrati totali.</p>`;
  $("liver").innerHTML = `<p><b>Grassi saturi porzione:</b> ${fmt(ev.pSat)}. Preferisci alimenti poco trasformati e privi di zuccheri aggiunti.</p>`;

  const missing = [ev.carbs, ev.sugars, ev.fiber, ev.sat].filter(x => x === null).length;
  $("warning").classList.toggle("hidden", missing < 2);
  $("warning").textContent = "Attenzione: mancano alcuni dati nutrizionali su Open Food Facts. Controlla l'etichetta sulla confezione.";

  const ingText = p.ingredients_text_it || p.ingredients_text || "Elenco ingredienti non disponibile nel database.";
  $("ingredients").textContent = ingText;

  $("result").classList.remove("hidden");
  $("result").scrollIntoView({ behavior: "smooth", block: "start" });
}

// ARCHIVIO LOCALE
function getArchive() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch (e) {
    return [];
  }
}

function saveCurrentToArchive() {
  if (!currentProduct) return;
  const portion = Math.max(1, Math.min(2000, Number($("portion").value) || 100));
  const ev = evaluateProduct(currentProduct, portion);
  const archive = getArchive().filter(x => x.code !== currentProduct.code);

  archive.unshift({
    code: currentProduct.code,
    name: currentProduct.product_name_it || currentProduct.product_name || "Prodotto",
    brand: currentProduct.brands || "",
    img: currentProduct.image_front_small_url || currentProduct.image_url || "",
    portion,
    rankColor: ev.rankColor,
    rankText: ev.rankText,
    rankPoints: ev.rankPoints,
    raw: currentProduct
  });

  localStorage.setItem(STORAGE_KEY, JSON.stringify(archive));
  alert("Prodotto salvato nell'archivio!");
}

function renderArchive() {
  const list = getArchive();
  const box = $("archiveList");
  if (!list.length) {
    box.innerHTML = `<p class="muted">Nessun prodotto salvato. Scansiona un codice e premi "Salva in Archivio".</p>`;
    return;
  }
  box.innerHTML = list.map((item, idx) => `
    <div class="archive-item" data-idx="${idx}">
      ${item.img ? `<img src="${esc(item.img)}" class="prod-thumb" alt="">` : `<div class="prod-thumb"></div>`}
      <div style="flex:1;min-width:0">
        <b>${esc(item.name)}</b>
        <div class="muted">${esc(item.brand)} · Porzione ${item.portion} g</div>
        <span class="badge ${item.rankColor}" style="margin-top:5px"><span class="dot ${item.rankColor}"></span> ${esc(item.rankText)}</span>
      </div>
    </div>`).join("");

  box.querySelectorAll(".archive-item").forEach(el => {
    el.onclick = () => {
      const item = list[Number(el.dataset.idx)];
      currentProduct = item.raw;
      $("barcode").value = item.code;
      $("portion").value = item.portion || 100;
      switchTab("tabScan");
      renderProduct(currentProduct);
    };
  });
}

// CLASSIFICA
function renderRanking() {
  const list = [...getArchive()].sort((a, b) => b.rankPoints - a.rankPoints);
  const box = $("rankList");
  if (!list.length) {
    box.innerHTML = `<p class="muted">Salva almeno un prodotto in Archivio per vedere la classifica.</p>`;
    return;
  }
  box.innerHTML = list.map((item, idx) => `
    <div class="archive-item" data-code="${esc(item.code)}">
      <b style="font-size:1.1rem;width:24px">#${idx + 1}</b>
      ${item.img ? `<img src="${esc(item.img)}" class="prod-thumb" alt="">` : `<div class="prod-thumb"></div>`}
      <div style="flex:1">
        <b>${esc(item.name)}</b>
        <div class="muted">${esc(item.brand)}</div>
        <span class="badge ${item.rankColor}" style="margin-top:4px"><span class="dot ${item.rankColor}"></span> ${esc(item.rankText)}</span>
      </div>
    </div>`).join("");

  box.querySelectorAll(".archive-item").forEach(el => {
    el.onclick = () => {
      const found = getArchive().find(x => x.code === el.dataset.code);
      if (found) {
        currentProduct = found.raw;
        $("portion").value = found.portion || 100;
        switchTab("tabScan");
        renderProduct(currentProduct);
      }
    };
  });
}

// ALTERNATIVE SUL MERCATO
async function loadAlternatives() {
  const box = $("altList");
  if (!currentProduct) {
    box.innerHTML = `<p class="muted">Nessun prodotto attivo. Scansiona o apri prima un prodotto dall'Archivio.</p>`;
    return;
  }
  const cats = Array.isArray(currentProduct.categories_tags) ? currentProduct.categories_tags : [];
  const mainCat = cats[cats.length - 1] || cats[0];
  if (!mainCat) {
    box.innerHTML = `<p class="muted">Categoria non disponibile per questo prodotto: impossibile cercare alternative automatiche.</p>`;
    return;
  }

  $("altIntro").textContent = `Alternative per "${currentProduct.product_name_it || currentProduct.product_name}" nella stessa categoria:`;
  box.innerHTML = `<p class="muted">Ricerca alternative su Open Food Facts…</p>`;

  try {
    const url = `https://world.openfoodfacts.org/api/v2/search?categories_tags=${encodeURIComponent(mainCat)}&countries_tags=en:italy&page_size=12&fields=code,product_name,product_name_it,brands,image_front_small_url,nutriments,additives_tags,nova_group`;
    const r = await fetch(url);
    const data = await r.json();
    const products = (data.products || []).filter(x => x.code && x.code !== currentProduct.code);

    const better = products
      .map(p => ({ p, ev: evaluateProduct(p, 100) }))
      .filter(x => x.ev.rankColor === "green" || x.ev.rankColor === "orange")
      .slice(0, 6);

    if (!better.length) {
      box.innerHTML = `<p class="muted">Nessuna alternativa migliore trovata nel database italiano per questa categoria.</p>`;
      return;
    }

    box.innerHTML = better.map(({ p, ev }) => `
      <div class="archive-item" data-code="${esc(p.code)}">
        ${p.image_front_small_url ? `<img src="${esc(p.image_front_small_url)}" class="prod-thumb" alt="">` : `<div class="prod-thumb"></div>`}
        <div style="flex:1">
          <b>${esc(p.product_name_it || p.product_name || "Prodotto alternativo")}</b>
          <div class="muted">${esc(p.brands || "")} · Carboidrati ${fmt(ev.carbs)}/100g · Zuccheri ${fmt(ev.sugars)}/100g</div>
          <span class="badge ${ev.rankColor}" style="margin-top:4px"><span class="dot ${ev.rankColor}"></span> ${esc(ev.rankText)}</span>
        </div>
      </div>`).join("");

    box.querySelectorAll(".archive-item").forEach(el => {
      el.onclick = () => findProduct(el.dataset.code, 100);
    });
  } catch (e) {
    box.innerHTML = `<p class="muted">Errore durante la ricerca delle alternative. Controlla la connessione.</p>`;
  }
}
