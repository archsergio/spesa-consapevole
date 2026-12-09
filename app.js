const $ = id => document.getElementById(id);
const STORAGE_KEY = "spesa_consapevole_archive_v3";
const LEGACY_STORAGE_KEYS = ["spesa_consapevole_archive_v2", "spesa_consapevole_archive_v1", "spesa_consapevole_archive"];
const LAST_STORE_KEY = "spesa_consapevole_last_store_v1";

let stream = null, timer = null, detector = null;
let currentProduct = null;
let currentEntryId = null;
let selectedIds = new Set();
let isStartingScan = false;

if ("serviceWorker" in navigator) {
  addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

const TABS = [
  ["tabScan", "viewScan"],
  ["tabArchive", "viewArchive"],
  ["tabRank", "viewRank"],
  ["tabAlt", "viewAlt"]
];

function switchTab(activeTabId) {
  stopScan();
  TABS.forEach(([tabId, viewId]) => {
    const active = tabId === activeTabId;
    $(tabId)?.classList.toggle("active", active);
    $(viewId)?.classList.toggle("hidden", !active);
  });
  if (activeTabId === "tabArchive") renderArchive();
  if (activeTabId === "tabRank") renderRanking();
  if (activeTabId === "tabAlt") loadAlternatives();
}

TABS.forEach(([tabId]) => {
  if ($(tabId)) $(tabId).onclick = () => switchTab(tabId);
});

if ($("start")) $("start").onclick = () => startScan(false);
if ($("stop")) $("stop").onclick = stopScan;
if ($("search")) $("search").onclick = () => findProduct($("barcode")?.value.trim() || "");
if ($("barcode")) {
  $("barcode").addEventListener("keydown", e => {
    if (e.key === "Enter") findProduct($("barcode").value.trim());
  });
}

if ($("portion")) {
  $("portion").addEventListener("input", () => {
    if (currentProduct) renderProduct(currentProduct);
  });
}
if ($("packWeight")) $("packWeight").addEventListener("input", updateUnitPriceNote);
if ($("priceInput")) $("priceInput").addEventListener("input", updateUnitPriceNote);
if ($("storeInput")) {
  $("storeInput").addEventListener("input", () => {
    const s = $("storeInput").value.trim();
    if (s) {
      try { localStorage.setItem(LAST_STORE_KEY, s); } catch (e) {}
    }
  });
}

if ($("saveProduct")) $("saveProduct").onclick = saveCurrentToArchive;
if ($("goAlt")) $("goAlt").onclick = () => switchTab("tabAlt");

if ($("clearArchive")) {
  $("clearArchive").onclick = () => {
    if (confirm("Vuoi cancellare tutti i prodotti salvati nell'archivio?")) {
      try {
        localStorage.removeItem(STORAGE_KEY);
        LEGACY_STORAGE_KEYS.forEach(k => localStorage.removeItem(k));
      } catch (e) {}
      selectedIds.clear();
      renderArchive();
    }
  };
}

if ($("compareBtn")) $("compareBtn").onclick = renderComparison;
if ($("resetCompareBtn")) {
  $("resetCompareBtn").onclick = () => {
    selectedIds.clear();
    $("compareBox")?.classList.add("hidden");
    renderArchive();
  };
}

window.addEventListener("load", () => {
  try {
    const savedStore = localStorage.getItem(LAST_STORE_KEY) || "";
    if (savedStore && $("storeInput") && !$("storeInput").value) {
      $("storeInput").value = savedStore;
    }
  } catch (e) {}

  try {
    migrateArchiveIfNeeded();
  } catch (e) {}

  startScan(true).catch(() => {});
});

async function startScan(silent = false) {
  if (isStartingScan) return;
  isStartingScan = true;

  const msg = $("scanMsg");
  const video = $("camera");

  try {
    if (!navigator.mediaDevices?.getUserMedia) {
      if (msg) msg.textContent = "Fotocamera non disponibile: digita il codice a barre qui sotto.";
      return;
    }
    if (!("BarcodeDetector" in window)) {
      if (msg) msg.textContent = "Scansione automatica non supportata da questo browser: digita il codice qui sotto.";
      return;
    }

    stopScan();
    detector = new BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] });
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: "environment" } },
      audio: false
    });

    if (!video) return;
    video.srcObject = stream;
    await video.play();

    if ($("start")) $("start").disabled = true;
    if ($("stop")) $("stop").disabled = false;
    if (msg) msg.textContent = "Inquadra il codice a barre nel riquadro.";

    timer = setInterval(async () => {
      if (!video || video.readyState < 2 || !detector) return;
      try {
        const found = await detector.detect(video);
        if (found && found.length) {
          const code = found[0].rawValue;
          if ($("barcode")) $("barcode").value = code;
          stopScan();
          findProduct(code);
        }
      } catch (e) {}
    }, 350);
  } catch (e) {
    if (msg) {
      msg.textContent = silent
        ? "Tocca 'Avvia fotocamera' per inquadrare oppure digita il codice manualmente."
        : "Permesso fotocamera negato o non disponibile. Inserisci il codice manualmente.";
    }
    stopScan();
  } finally {
    isStartingScan = false;
  }
}

function stopScan() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  if (stream) {
    try { stream.getTracks().forEach(t => t.stop()); } catch (e) {}
    stream = null;
  }
  if ($("camera")) {
    try { $("camera").srcObject = null; } catch (e) {}
  }
  if ($("start")) $("start").disabled = false;
  if ($("stop")) $("stop").disabled = true;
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

function fmtEuro(v) {
  return v === null || !Number.isFinite(v)
    ? "n.d."
    : `${v.toLocaleString("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
}

function per(v, p) {
  return v === null ? null : v * p / 100;
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function safeClassifyAdditive(tag) {
  if (typeof classifyAdditive === "function") {
    return classifyAdditive(tag);
  }
  const clean = String(tag || "").replace(/^en:/i, "").toUpperCase();
  return { code: clean, name: "Additivo", risk: "limited", label: "Da valutare" };
}

function makeEntryId(code, store) {
  const cleanStore = String(store || "").trim().toLowerCase().replace(/\s+/g, " ");
  return cleanStore ? `${code}__${cleanStore}` : code;
}

function parseQuantityGrams(p) {
  const qtyText = p?.quantity || "";
  if (qtyText) {
    const m = String(qtyText).toLowerCase().replace(",", ".").match(/(\d+(?:\.\d+)?)\s*(kg|g|cl|l|ml)\b/);
    if (m) {
      const num = parseFloat(m[1]);
      const unit = m[2];
      if (unit === "kg" || unit === "l") return Math.round(num * 1000);
      if (unit === "cl") return Math.round(num * 10);
      return Math.round(num);
    }
  }

  const rawQty = val(p, ["product_quantity"]);
  if (rawQty !== null && rawQty > 0) {
    const u = String(p?.product_quantity_unit || "g").toLowerCase();
    if (u === "kg" || u === "l") return Math.round(rawQty * 1000);
    if (u === "cl") return Math.round(rawQty * 10);
    return Math.round(rawQty);
  }

  const alcohol = val(p?.nutriments, ["alcohol_100g"]);
  if (detectLikelyAlcoholic(p, alcohol)) {
    return 750;
  }
  return "";
}

function detectLikelyAlcoholic(p, alcohol) {
  if (alcohol !== null && alcohol > 0) return true;
  if (alcohol === 0) return false;

  const cats = Array.isArray(p?.categories_tags) ? p.categories_tags.join(" ") : "";
  const title = `${p?.product_name_it || ""} ${p?.product_name || ""} ${p?.brands || ""}`;
  const hay = `${cats} ${title}`.toLowerCase().replace(/_/g, "-");

  if (/(non-alcoholic|alcohol-free|analcol|0[,.]0\s*%?\s*vol)/i.test(hay)) {
    return false;
  }

  return /(alcoholic|wine|vino|barbera|nebbiolo|dolcetto|chianti|merlot|cabernet|prosecco|spumante|champagne|beer|birra|\bale\b|lager|stout|cider|sidro|spirit|liquor|amaro|grappa|whisky|whiskey|rum|gin|vodka|vermouth|aperitif|aperitivo)/i.test(hay);
}

function updateUnitPriceNote() {
  const note = $("unitPriceNote");
  if (!note) return;
  const price = parseFloat($("priceInput")?.value);
  const weight = parseFloat($("packWeight")?.value);
  const portion = parseFloat($("portion")?.value) || 100;

  if (!Number.isFinite(price) || price <= 0) {
    note.textContent = "Inserisci il prezzo visto a scaffale (75 cl = 750) per confrontare anche la convenienza.";
    return;
  }
  if (Number.isFinite(weight) && weight > 0) {
    const perKg = (price / weight) * 1000;
    const perPortion = (price / weight) * portion;
    note.textContent = `Prezzo al kg/l: ${fmtEuro(perKg)} · Costo stimato per porzione da ${portion} g/ml: ${fmtEuro(perPortion)}`;
  } else {
    note.textContent = `Prezzo confezione: ${fmtEuro(price)} (inserisci il peso/volume in g o ml — 75 cl = 750 — per calcolare il prezzo al kg/l).`;
  }
}

async function findProduct(code, savedMeta = null) {
  code = String(code).replace(/\s/g, "");
  if (!/^\d{8,14}$/.test(code)) {
    alert("Inserisci un codice a barre valido di 8-14 cifre.");
    return;
  }

  if ($("search")) {
    $("search").disabled = true;
    $("search").textContent = "Cerco…";
  }

  try {
    const fields = "code,product_name,product_name_it,brands,quantity,product_quantity,product_quantity_unit,image_front_small_url,image_url,nutriments,ingredients_text,ingredients_text_it,ingredients_text_de,additives_tags,nova_group,categories_tags";
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${fields}`);
    if (!r.ok) throw Error("Errore rete");
    const data = await r.json();
    if (data.status !== 1 || !data.product) throw Error("Non trovato");

    currentProduct = data.product;
    currentProduct.code = code;

    let lastStore = "";
    try { lastStore = localStorage.getItem(LAST_STORE_KEY) || ""; } catch (e) {}
    const activeStore = savedMeta?.store ?? ($("storeInput")?.value.trim() || lastStore);
    const matchingEntry = savedMeta || getArchive().find(x => x.code === code && (x.store || "") === activeStore) || null;

    currentEntryId = matchingEntry?.id || makeEntryId(code, activeStore);

    if ($("portion")) $("portion").value = matchingEntry?.portion || 100;
    if ($("packWeight")) $("packWeight").value = matchingEntry?.packWeight || parseQuantityGrams(currentProduct);
    if ($("priceInput")) $("priceInput").value = matchingEntry?.price || "";
    if ($("storeInput")) $("storeInput").value = matchingEntry?.store ?? activeStore;

    switchTab("tabScan");
    renderProduct(currentProduct);
  } catch (e) {
    alert(e.message === "Non trovato"
      ? "Prodotto non trovato su Open Food Facts. Controlla il codice."
      : "Connessione assente o errore nel recupero dati.");
  } finally {
    if ($("search")) {
      $("search").disabled = false;
      $("search").textContent = "Cerca prodotto";
    }
  }
}

function evaluateProduct(p, portion) {
  p = p || {};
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

  const hasKnownAlcohol = alcohol !== null && alcohol > 0;
  const likelyAlcoholic = detectLikelyAlcoholic(p, alcohol);
  const missingAlcoholOnAlcoholic = likelyAlcoholic && (alcohol === null || alcohol === 0);

  const pCarbs = per(carbs, portion);
  const pSugars = per(sugars, portion);
  const pFiber = per(fiber, portion);
  const pSat = per(sat, portion);
  const pSalt = per(salt, portion);
  const pProtein = per(protein, portion);
  const pAdded = per(added, portion);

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
        : (hasKnownAlcohol || missingAlcoholOnAlcoholic)
          ? {
              color: "orange",
              label: "Arancione · alcol da valutare",
              reason: hasKnownAlcohol
                ? `${fmt(pCarbs)} carboidrati e ${fmt(pSugars)} zuccheri, ma l'alcol va valutato con il medico.`
                : "Prodotto alcolico senza gradazione nel database: verifica etichetta e impatto glicemico."
            }
          : {
              color: "green",
              label: "Verde · favorevole",
              reason: `Solo ${fmt(pCarbs)} carboidrati e ${fmt(pSugars)} zuccheri nella porzione.`
            };

  let liver;
  if (hasKnownAlcohol) {
    liver = {
      color: "red",
      label: "Rosso · contiene alcol",
      reason: `Alcol ${fmt(alcohol, "% vol")}: da evitare o limitare con fegato grasso.`
    };
  } else if (missingAlcoholOnAlcoholic) {
    liver = {
      color: "orange",
      label: "Arancione · gradazione n.d.",
      reason: "Bevanda/prodotto alcolico senza gradazione nel database: controlla l'etichetta sulla bottiglia."
    };
  } else if ((pAdded !== null && pAdded > 10) || (pSat !== null && pSat > 5) || nova === 4) {
    liver = {
      color: "red",
      label: "Rosso · da limitare",
      reason: "Presenza elevata di grassi saturi, zuccheri aggiunti o prodotto ultra-processato (NOVA 4)."
    };
  } else if ((pAdded !== null && pAdded > 5) || (pSat !== null && pSat > 1.5) || nova === 3) {
    liver = {
      color: "orange",
      label: "Arancione · attenzione",
      reason: "Valori intermedi di grassi saturi, zuccheri aggiunti o trasformazione."
    };
  } else {
    liver = {
      color: "green",
      label: "Verde · favorevole",
      reason: "Nessuna criticità rilevante su saturi, zuccheri aggiunti o alcol."
    };
  }

  const additives = (Array.isArray(p.additives_tags) ? p.additives_tags : []).map(safeClassifyAdditive);
  const highRiskAdd = additives.filter(a => a.risk === "high").length;

  let rankColor = "green";
  let rankText = "Eccellente / Buono";
  let rankPoints = 85;

  if (diabetes.color === "red" || liver.color === "red" || highRiskAdd > 0 || hasKnownAlcohol) {
    rankColor = "red";
    rankText = "Scarso";
    rankPoints = 25;
  } else if (diabetes.color === "orange" || liver.color === "orange" || additives.length >= 3 || missingAlcoholOnAlcoholic) {
    rankColor = "orange";
    rankText = "Mediocre";
    rankPoints = 55;
  } else {
    if (pFiber !== null && pFiber >= 4) rankPoints += 10;
  }

  const factors = [];
  if (likelyAlcoholic) {
    factors.push({
      name: "Contenuto alcolico",
      valueText: hasKnownAlcohol ? fmt(alcohol, "% vol") : "Non indicato nel database",
      positive: false,
      pct: hasKnownAlcohol ? Math.min(100, Math.round((alcohol / 16) * 100)) : 60,
      minLabel: "0% (Assente)",
      midLabel: "8% vol",
      maxLabel: "16%+ vol",
      note: hasKnownAlcohol
        ? "L'alcol è sfavorevole per il fegato grasso e va gestito con attenzione nel diabete."
        : "Il database non riporta la gradazione: verifica sempre la percentuale sull'etichetta."
    });
  }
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
    carbs, sugars, fiber, sat, salt, protein, kcal, alcohol,
    pCarbs, pSugars, pFiber, pSat, pSalt, pProtein,
    hasKnownAlcohol, missingAlcoholOnAlcoholic,
    diabetes, liver, rankColor, rankText, rankPoints,
    additives, factors
  };
}

function renderProduct(p) {
  const portion = Math.max(1, Math.min(2000, Number($("portion")?.value) || 100));
  const ev = evaluateProduct(p, portion);
  updateUnitPriceNote();

  if ($("name")) $("name").textContent = p.product_name_it || p.product_name || "Prodotto senza nome";
  if ($("brand")) $("brand").textContent = [p.brands, p.quantity].filter(Boolean).join(" · ");

  const imgUrl = p.image_front_small_url || p.image_url;
  if ($("prodImg")) {
    if (imgUrl) {
      $("prodImg").src = imgUrl;
      $("prodImg").classList.remove("hidden");
    } else {
      $("prodImg").classList.add("hidden");
    }
  }

  const badge = $("overallBadge");
  if (badge) {
    badge.className = `badge ${ev.rankColor}`;
    badge.innerHTML = `<span class="dot ${ev.rankColor}"></span> ${ev.rankText}`;
  }

  if ($("trafficLights")) {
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
  }

  const rows = [
    ["Carboidrati", ev.carbs, "g"],
    ["di cui zuccheri", ev.sugars, "g"],
    ["Fibre", ev.fiber, "g"],
    ["Grassi saturi", ev.sat, "g"],
    ["Sale", ev.salt, "g"],
    ["Energia", ev.kcal, "kcal"]
  ];
  if ($("metrics")) {
    $("metrics").innerHTML = rows.map(([label, v, u]) => `
      <div class="metric">
        <small>${label}</small>
        <b>${fmt(per(v, portion), u)}</b>
        <small>su ${portion}g/ml · ${fmt(v, u)} / 100g/ml</small>
      </div>`).join("");
  }

  if ($("scaleDetail")) $("scaleDetail").classList.add("hidden");
  if ($("factorList")) {
    $("factorList").innerHTML = ev.factors.map((f, idx) => `
      <button type="button" class="item-btn" data-fidx="${idx}">
        <span><b>${f.positive ? "Positivo" : "Negativo"}:</b> ${esc(f.name)}</span>
        <span><b>${esc(f.valueText)}</b> ▸</span>
      </button>`).join("");

    $("factorList").querySelectorAll(".item-btn").forEach(btn => {
      btn.onclick = () => {
        const f = ev.factors[Number(btn.dataset.fidx)];
        const box = $("scaleDetail");
        if (!box) return;
        box.classList.remove("hidden");
        box.innerHTML = `
          <b>${esc(f.name)}: ${esc(f.valueText)} (porzione ${portion} g/ml)</b>
          <div class="scale-bar"><div class="scale-pin" style="left:${f.pct}%"></div></div>
          <div class="scale-labels"><span>${esc(f.minLabel)}</span><span>${esc(f.midLabel)}</span><span>${esc(f.maxLabel)}</span></div>
          <p class="hint" style="margin:8px 0 0">${esc(f.note)}</p>`;
      };
    });
  }

  if ($("additivesBox")) {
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
  }

  if ($("diabetes")) {
    $("diabetes").innerHTML = `<p><b>Carboidrati porzione:</b> ${fmt(ev.pCarbs)} (zuccheri ${fmt(ev.pSugars)}, fibre ${fmt(ev.pFiber)}). Gli zuccheri sono già inclusi nei carboidrati totali.</p>`;
  }

  let liverExtra = "";
  if (ev.hasKnownAlcohol) {
    liverExtra = " Il prodotto contiene alcol: è un fattore critico per il fegato grasso e va valutato con il medico.";
  } else if (ev.missingAlcoholOnAlcoholic) {
    liverExtra = " Attenzione: il database non indica la gradazione alcolica ma il prodotto risulta alcolico o potenzialmente tale; verifica l'etichetta sulla bottiglia.";
  }
  if ($("liver")) {
    $("liver").innerHTML = `<p><b>Grassi saturi porzione:</b> ${fmt(ev.pSat)}. Preferisci alimenti poco trasformati e privi di zuccheri aggiunti.${esc(liverExtra)}</p>`;
  }

  const missing = [ev.carbs, ev.sugars, ev.fiber, ev.sat].filter(x => x === null).length;
  if ($("warning")) {
    $("warning").classList.toggle("hidden", missing < 2 && !ev.missingAlcoholOnAlcoholic);
    $("warning").textContent = ev.missingAlcoholOnAlcoholic
      ? "Attenzione: la gradazione alcolica non è indicata nel database o mancano dati nutrizionali. Controlla sempre l'etichetta sulla confezione."
      : "Attenzione: mancano alcuni dati nutrizionali su Open Food Facts. Controlla l'etichetta sulla confezione.";
  }

  const ingText = p.ingredients_text_it || p.ingredients_text || "Elenco ingredienti non disponibile nel database.";
  if ($("ingredients")) $("ingredients").textContent = ingText;

  if ($("result")) {
    $("result").classList.remove("hidden");
    $("result").scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

// ARCHIVIO LOCALE (chiave distinta per codice + supermercato + migrazione automatica)
function normalizeArchiveItems(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter(item => item && typeof item === "object" && (item.code || item.raw?.code))
    .map(item => {
      const code = String(item.code || item.raw?.code || "").trim();
      const store = String(item.store || "").trim();
      return {
        ...item,
        code,
        store,
        id: item.id || makeEntryId(code, store)
      };
    });
}

function migrateArchiveIfNeeded() {
  try {
    const rawCurrent = localStorage.getItem(STORAGE_KEY);
    const currentList = normalizeArchiveItems(rawCurrent ? JSON.parse(rawCurrent) : []);
    const mergedById = new Map(currentList.map(item => [item.id, item]));
    let changed = false;

    for (const oldKey of LEGACY_STORAGE_KEYS) {
      const raw = localStorage.getItem(oldKey);
      if (!raw) continue;
      const oldList = normalizeArchiveItems(JSON.parse(raw));
      for (const item of oldList) {
        if (!mergedById.has(item.id)) {
          mergedById.set(item.id, item);
          changed = true;
        }
      }
    }

    const finalList = Array.from(mergedById.values());
    if (changed || rawCurrent === null) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(finalList));
    }
    return finalList;
  } catch (e) {
    return [];
  }
}

function getArchive() {
  return migrateArchiveIfNeeded();
}

function saveCurrentToArchive() {
  if (!currentProduct) return;
  const portion = Math.max(1, Math.min(2000, Number($("portion")?.value) || 100));
  const packWeight = parseFloat($("packWeight")?.value) || null;
  const price = parseFloat($("priceInput")?.value) || null;
  const store = $("storeInput")?.value.trim() || "";

  try {
    if (store) localStorage.setItem(LAST_STORE_KEY, store);
  } catch (e) {}

  const entryId = makeEntryId(currentProduct.code, store);
  currentEntryId = entryId;

  const ev = evaluateProduct(currentProduct, portion);
  const archive = getArchive().filter(x => x.id !== entryId);

  archive.unshift({
    id: entryId,
    code: currentProduct.code,
    name: currentProduct.product_name_it || currentProduct.product_name || "Prodotto",
    brand: currentProduct.brands || "",
    img: currentProduct.image_front_small_url || currentProduct.image_url || "",
    portion,
    packWeight,
    price,
    store,
    rankColor: ev.rankColor,
    rankText: ev.rankText,
    rankPoints: ev.rankPoints,
    raw: currentProduct
  });

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(archive));
  } catch (e) {}
  alert(store ? `Prodotto salvato in archivio per ${store}!` : "Prodotto salvato in archivio!");
}

function updateCompareButtons() {
  const count = selectedIds.size;
  if ($("compareBtn")) {
    $("compareBtn").disabled = count < 2;
    $("compareBtn").textContent = `Confronta selezionati (${count})`;
  }
  if ($("resetCompareBtn")) $("resetCompareBtn").classList.toggle("hidden", count === 0);
}

function renderArchive() {
  const list = getArchive();
  const box = $("archiveList");
  if (!box) return;
  updateCompareButtons();

  if (!list.length) {
    $("compareBox")?.classList.add("hidden");
    box.innerHTML = `<p class="muted">Nessun prodotto salvato. Scansiona un codice, inserisci eventualmente prezzo e supermercato, e premi "Salva in Archivio".</p>`;
    return;
  }

  box.innerHTML = list.map((item, idx) => {
    const ev = evaluateProduct(item.raw || {}, item.portion || 100);
    const checked = selectedIds.has(item.id) ? "checked" : "";
    const priceInfo = item.price
      ? ` · ${fmtEuro(item.price)}${item.packWeight ? ` (${fmtEuro((item.price / item.packWeight) * 1000)}/l-kg)` : ""}`
      : "";
    const storeInfo = item.store ? ` · ${item.store}` : "";
    const badgeColor = item.raw ? ev.rankColor : (item.rankColor || "orange");
    const badgeText = item.raw ? ev.rankText : (item.rankText || "Salvato");

    return `
      <div class="archive-item">
        <input type="checkbox" class="cmp-check" data-id="${esc(item.id)}" ${checked} aria-label="Seleziona per confronto">
        ${item.img ? `<img src="${esc(item.img)}" class="prod-thumb" alt="">` : `<div class="prod-thumb"></div>`}
        <div class="archive-body" data-idx="${idx}">
          <b>${esc(item.name || "Prodotto")}</b>
          <div class="muted">${esc(item.brand || "")} · Porzione ${item.portion || 100} g/ml${esc(priceInfo)}${esc(storeInfo)}</div>
          <span class="badge ${badgeColor}" style="margin-top:5px"><span class="dot ${badgeColor}"></span> ${esc(badgeText)}</span>
        </div>
      </div>`;
  }).join("");

  box.querySelectorAll(".cmp-check").forEach(cb => {
    cb.onchange = () => {
      const id = cb.dataset.id;
      if (cb.checked) selectedIds.add(id);
      else selectedIds.delete(id);
      updateCompareButtons();
    };
  });

  box.querySelectorAll(".archive-body").forEach(el => {
    el.onclick = () => {
      const item = list[Number(el.dataset.idx)];
      if (!item) return;
      if (item.raw) {
        currentProduct = item.raw;
        currentProduct.code = item.code;
        currentEntryId = item.id;
        if ($("barcode")) $("barcode").value = item.code;
        if ($("portion")) $("portion").value = item.portion || 100;
        if ($("packWeight")) $("packWeight").value = item.packWeight || "";
        if ($("priceInput")) $("priceInput").value = item.price || "";
        if ($("storeInput")) $("storeInput").value = item.store || "";
        switchTab("tabScan");
        renderProduct(currentProduct);
      } else if (item.code) {
        findProduct(item.code, item);
      }
    };
  });
}

function renderComparison() {
  const archive = getArchive();
  const items = archive
    .filter(x => selectedIds.has(x.id))
    .map(item => {
      const ev = evaluateProduct(item.raw || {}, item.portion || 100);
      const pricePerKg = (item.price && item.packWeight) ? (item.price / item.packWeight) * 1000 : null;
      return { item, ev, pricePerKg };
    })
    .sort((a, b) => {
      if (b.ev.rankPoints !== a.ev.rankPoints) return b.ev.rankPoints - a.ev.rankPoints;
      const pa = a.pricePerKg ?? a.item.price ?? 999999;
      const pb = b.pricePerKg ?? b.item.price ?? 999999;
      return pa - pb;
    });

  if (items.length < 2) return;

  const box = $("compareBox");
  if (!box) return;
  box.classList.remove("hidden");

  const best = items[0];
  const bestReason = `Scelta consigliata in base ai criteri: <b>${esc(best.item.name)}</b> (${esc(best.ev.rankText)}${best.item.store ? ` presso ${esc(best.item.store)}` : ""}).`;

  box.innerHTML = `
    <h3 style="margin-top:0">Confronto diretto (ordinato per idoneità salute, poi prezzo)</h3>
    <p class="hint">${bestReason}</p>
    <div class="compare-wrap">
      <table class="compare-table">
        <thead>
          <tr>
            <th>Parametro</th>
            ${items.map(({ item }) => `<th>${esc(item.name)}<br><small class="muted">${esc(item.brand)}${item.store ? ` · ${esc(item.store)}` : ""}</small></th>`).join("")}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><b>Giudizio globale</b></td>
            ${items.map(({ ev }) => `<td><span class="badge ${ev.rankColor}"><span class="dot ${ev.rankColor}"></span> ${esc(ev.rankText)}</span></td>`).join("")}
          </tr>
          <tr>
            <td><b>Diabete tipo 2</b></td>
            ${items.map(({ ev }) => `<td><span class="dot ${ev.diabetes.color}"></span> ${esc(ev.diabetes.label)}</td>`).join("")}
          </tr>
          <tr>
            <td><b>Fegato grasso</b></td>
            ${items.map(({ ev }) => `<td><span class="dot ${ev.liver.color}"></span> ${esc(ev.liver.label)}</td>`).join("")}
          </tr>
          <tr>
            <td><b>Porzione valutata</b></td>
            ${items.map(({ item }) => `<td>${item.portion || 100} g/ml</td>`).join("")}
          </tr>
          <tr>
            <td><b>Carboidrati / porzione</b></td>
            ${items.map(({ ev }) => `<td>${fmt(ev.pCarbs)}</td>`).join("")}
          </tr>
          <tr>
            <td><b>Zuccheri / porzione</b></td>
            ${items.map(({ ev }) => `<td>${fmt(ev.pSugars)}</td>`).join("")}
          </tr>
          <tr>
            <td><b>Fibre / porzione</b></td>
            ${items.map(({ ev }) => `<td>${fmt(ev.pFiber)}</td>`).join("")}
          </tr>
          <tr>
            <td><b>Grassi saturi / porzione</b></td>
            ${items.map(({ ev }) => `<td>${fmt(ev.pSat)}</td>`).join("")}
          </tr>
          <tr>
            <td><b>Additivi</b></td>
            ${items.map(({ ev }) => `<td>${ev.additives.length ? ev.additives.map(a => a.code).join(", ") : "Nessuno"}</td>`).join("")}
          </tr>
          <tr>
            <td><b>Prezzo e negozio</b></td>
            ${items.map(({ item, pricePerKg }) => {
              if (!item.price) return `<td><span class="muted">Non inserito</span></td>`;
              return `<td><b>${fmtEuro(item.price)}</b>${pricePerKg ? `<br><small>${fmtEuro(pricePerKg)} / l-kg</small>` : ""}${item.store ? `<br><small>${esc(item.store)}</small>` : ""}</td>`;
            }).join("")}
          </tr>
        </tbody>
      </table>
    </div>`;

  box.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// CLASSIFICA
function renderRanking() {
  const list = [...getArchive()]
    .map(item => ({ item, ev: evaluateProduct(item.raw || {}, item.portion || 100) }))
    .sort((a, b) => b.ev.rankPoints - a.ev.rankPoints);

  const box = $("rankList");
  if (!box) return;
  if (!list.length) {
    box.innerHTML = `<p class="muted">Salva almeno un prodotto in Archivio per vedere la classifica.</p>`;
    return;
  }
  box.innerHTML = list.map(({ item, ev }, idx) => `
    <div class="archive-item">
      <b style="font-size:1.1rem;width:24px">#${idx + 1}</b>
      ${item.img ? `<img src="${esc(item.img)}" class="prod-thumb" alt="">` : `<div class="prod-thumb"></div>`}
      <div class="archive-body" data-id="${esc(item.id)}">
        <b>${esc(item.name)}</b>
        <div class="muted">${esc(item.brand)}${item.price ? ` · ${fmtEuro(item.price)}` : ""}${item.store ? ` (${esc(item.store)})` : ""}</div>
        <span class="badge ${ev.rankColor}" style="margin-top:4px"><span class="dot ${ev.rankColor}"></span> ${esc(ev.rankText)}</span>
      </div>
    </div>`).join("");

  box.querySelectorAll(".archive-body").forEach(el => {
    el.onclick = () => {
      const found = getArchive().find(x => x.id === el.dataset.id);
      if (found) findProduct(found.code, found);
    };
  });
}

// ALTERNATIVE SUL MERCATO
async function loadAlternatives() {
  const box = $("altList");
  if (!box) return;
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

  if ($("altIntro")) {
    $("altIntro").textContent = `Alternative per "${currentProduct.product_name_it || currentProduct.product_name}" nella stessa categoria:`;
  }
  box.innerHTML = `<p class="muted">Ricerca alternative su Open Food Facts…</p>`;

  try {
    const url = `https://world.openfoodfacts.org/api/v2/search?categories_tags=${encodeURIComponent(mainCat)}&countries_tags=en:italy&page_size=12&fields=code,product_name,product_name_it,brands,quantity,image_front_small_url,nutriments,additives_tags,nova_group`;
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
      <div class="archive-item">
        ${p.image_front_small_url ? `<img src="${esc(p.image_front_small_url)}" class="prod-thumb" alt="">` : `<div class="prod-thumb"></div>`}
        <div class="archive-body" data-code="${esc(p.code)}">
          <b>${esc(p.product_name_it || p.product_name || "Prodotto alternativo")}</b>
          <div class="muted">${esc(p.brands || "")} · Carboidrati ${fmt(ev.carbs)}/100g · Zuccheri ${fmt(ev.sugars)}/100g</div>
          <span class="badge ${ev.rankColor}" style="margin-top:4px"><span class="dot ${ev.rankColor}"></span> ${esc(ev.rankText)}</span>
        </div>
      </div>`).join("");

    box.querySelectorAll(".archive-body").forEach(el => {
      el.onclick = () => findProduct(el.dataset.code);
    });
  } catch (e) {
    box.innerHTML = `<p class="muted">Errore durante la ricerca delle alternative. Controlla la connessione.</p>`;
  }
}
