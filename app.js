const $ = id => document.getElementById(id);
const STORAGE_KEY = "spesa_consapevole_archive_v3";
const LEGACY_STORAGE_KEYS = ["spesa_consapevole_archive_v2", "spesa_consapevole_archive_v1", "spesa_consapevole_archive"];
const LAST_STORE_KEY = "spesa_consapevole_last_store_v1";
const PANTRY_KEY = "spesa_consapevole_pantry_v1";

const PANTRY_ESSENTIALS = [
  // Dispensa a lunga conservazione
  { id: "p_sgombro", area: "Dispensa", name: "Sgombro o filetti di tonno in conserva (al naturale o EVO)", note: "Proteine veloci + Omega-3 amici del fegato" },
  { id: "p_sardine", area: "Dispensa", name: "Sardine o alici sott'olio / in conserva", note: "Ottimo apporto proteico e di grassi buoni" },
  { id: "p_legumi_vetro", area: "Dispensa", name: "Legumi cotti in vetro (ceci, lenticchie, cannellini)", note: "Sciacquare bene per ridurre il sodio; bilanciano i primi" },
  { id: "p_noci_semi", area: "Dispensa", name: "Noci, mandorle, semi di chia o lino macinati", note: "Fibre e grassi buoni per frenare il picco glicemico" },
  { id: "p_avena", area: "Dispensa", name: "Fiocchi d'avena integrali al naturale", note: "Beta-glucani utili per colesterolo LDL e glicemia" },
  { id: "p_pasta_int", area: "Dispensa", name: "Pasta 100% integrale o pasta di legumi", note: "Più fibre e rilascio più lento dei carboidrati" },
  { id: "p_riso_segale", area: "Dispensa", name: "Riso Basmati integrale / Venere o pane di segale integrale", note: "Basi a minor impatto glicemico rispetto ai raffinati" },
  { id: "p_evo_spezie", area: "Dispensa", name: "Olio extravergine d'oliva, limone/aceto di mele, cannella", note: "Condimenti funzionali per sapore e controllo glicemico" },
  { id: "p_fondente", area: "Dispensa", name: "Cioccolato fondente extra 85%–90%", note: "Sfizio a fine pasto con pochi zuccheri e polifenoli" },

  // Frigorifero
  { id: "f_finocchi_verdur", area: "Frigorifero", name: "Finocchi, radicchio, rucola, spinacino, zucchine o broccoli", note: "Verdura 'barriera' di fibre prima del pasto" },
  { id: "f_yogurt_kefir", area: "Frigorifero", name: "Yogurt greco bianco (0%–2%) o kefir senza zuccheri aggiunti", note: "Proteine e fermenti per colazione o spuntino bilanciato" },
  { id: "f_ricotta_fiocchi", area: "Frigorifero", name: "Ricotta vaccina fresca o fiocchi di latte", note: "Alternative lattiero-casearie più leggere" },
  { id: "f_uova_carni", area: "Frigorifero", name: "Uova, fesa di tacchino/pollo o bresaola", note: "Secondi piatti rapidi per non lasciare soli i carboidrati" },

  // Freezer
  { id: "z_verdure_surg", area: "Freezer", name: "Verdure surgelate al naturale (broccoli, spinaci, fagiolini)", note: "Sempre pronte in padella in pochi minuti" },
  { id: "z_pesce_surg", area: "Freezer", name: "Filetti di pesce surgelati al naturale (merluzzo, salmone)", note: "Risorsa salva-cena senza zuccheri né panature" },
  { id: "z_pane_fette", area: "Freezer", name: "Pane integrale o di segale a fette congelato", note: "Si tosta al bisogno senza sprechi" }
];

let stream = null, timer = null, detector = null;
let currentProduct = null;
let currentEntryId = null;
let selectedIds = new Set();
let isStartingScan = false;
let pantryFilter = "all"; // "all" | "missing" | "stocked"

if ("serviceWorker" in navigator) {
  addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

const TABS = [
  ["tabScan", "viewScan"],
  ["tabArchive", "viewArchive"],
  ["tabRank", "viewRank"],
  ["tabAlt", "viewAlt"],
  ["tabPantry", "viewPantry"]
];

function ensurePantryTabAndView() {
  if (!$("tabPantry")) {
    const tabAlt = $("tabAlt");
    const tabBar = tabAlt?.parentElement;
    if (tabBar) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "tabPantry";
      btn.className = tabAlt.className.replace(/\bactive\b/g, "").trim();
      btn.textContent = "Dispensa";
      tabBar.appendChild(btn);
    }
  }

  if (!$("viewPantry")) {
    const viewAlt = $("viewAlt");
    const container = viewAlt?.parentElement;
    if (container) {
      const sec = document.createElement("section");
      sec.id = "viewPantry";
      sec.className = `${viewAlt.className} hidden`.trim();
      sec.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px">
          <div>
            <h2 style="margin:0">Dispensa Base</h2>
            <div id="pantrySummary" class="muted" style="margin-top:2px"></div>
          </div>
          <button type="button" id="resetPantryBtn" class="btn secondary" style="padding:6px 10px;font-size:0.85rem">Azzera spunte</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">
          <button type="button" class="btn secondary pantry-filter active" data-pfilter="all" style="padding:6px 10px;font-size:0.85rem">Tutti</button>
          <button type="button" class="btn secondary pantry-filter" data-pfilter="missing" style="padding:6px 10px;font-size:0.85rem">Da comprare</button>
          <button type="button" class="btn secondary pantry-filter" data-pfilter="stocked" style="padding:6px 10px;font-size:0.85rem">In casa</button>
        </div>
        <div id="pantryList"></div>`;
      container.appendChild(sec);
    }
  }

  if ($("resetPantryBtn") && !$("resetPantryBtn").dataset.bound) {
    $("resetPantryBtn").dataset.bound = "1";
    $("resetPantryBtn").onclick = () => {
      if (confirm("Vuoi togliere tutte le spunte dalla Dispensa base?")) {
        savePantryChecked(new Set());
        renderPantry();
      }
    };
  }

  document.querySelectorAll(".pantry-filter").forEach(btn => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = "1";
    btn.onclick = () => {
      pantryFilter = btn.dataset.pfilter || "all";
      document.querySelectorAll(".pantry-filter").forEach(b => {
        b.classList.toggle("active", b.dataset.pfilter === pantryFilter);
      });
      renderPantry();
    };
  });
}

function getPantryChecked() {
  try {
    const raw = localStorage.getItem(PANTRY_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr.map(String) : []);
  } catch (e) {
    return new Set();
  }
}

function savePantryChecked(setObj) {
  try {
    localStorage.setItem(PANTRY_KEY, JSON.stringify(Array.from(setObj)));
  } catch (e) {}
}

function renderPantry() {
  ensurePantryTabAndView();
  const listEl = $("pantryList");
  const summaryEl = $("pantrySummary");
  if (!listEl) return;

  const checkedSet = getPantryChecked();
  const totalCount = PANTRY_ESSENTIALS.length;
  const stockedCount = PANTRY_ESSENTIALS.filter(item => checkedSet.has(item.id)).length;
  const toBuyCount = totalCount - stockedCount;

  if (summaryEl) {
    summaryEl.textContent = `In casa: ${stockedCount}/${totalCount} · Da comprare: ${toBuyCount}`;
  }

  const filtered = PANTRY_ESSENTIALS.filter(item => {
    const isStocked = checkedSet.has(item.id);
    if (pantryFilter === "missing") return !isStocked;
    if (pantryFilter === "stocked") return isStocked;
    return true;
  });

  if (!filtered.length) {
    listEl.innerHTML = `<p class="muted">Nessun alimento in questo filtro.</p>`;
    return;
  }

  const areas = ["Dispensa", "Frigorifero", "Freezer"];
  listEl.innerHTML = areas.map(area => {
    const items = filtered.filter(x => x.area === area);
    if (!items.length) return "";
    return `
      <div style="margin-bottom:14px">
        <h4 style="margin:0 0 6px">${esc(area)}</h4>
        ${items.map(item => {
          const isChecked = checkedSet.has(item.id);
          return `
            <label class="archive-item" style="cursor:pointer;gap:10px;${isChecked ? "opacity:0.75" : ""}">
              <input type="checkbox" class="pantry-check" data-pid="${esc(item.id)}" ${isChecked ? "checked" : ""}>
              <div class="archive-body" style="cursor:pointer">
                <b style="${isChecked ? "text-decoration:line-through" : ""}">${esc(item.name)}</b>
                <div class="muted">${esc(item.note)}</div>
              </div>
            </label>`;
        }).join("")}
      </div>`;
  }).join("");

  listEl.querySelectorAll(".pantry-check").forEach(cb => {
    cb.onchange = () => {
      const next = getPantryChecked();
      if (cb.checked) next.add(cb.dataset.pid);
      else next.delete(cb.dataset.pid);
      savePantryChecked(next);
      renderPantry();
    };
  });
}

function switchTab(activeTabId) {
  ensurePantryTabAndView();
  stopScan();
  TABS.forEach(([tabId, viewId]) => {
    const active = tabId === activeTabId;
    $(tabId)?.classList.toggle("active", active);
    $(viewId)?.classList.toggle("hidden", !active);
  });
  if (activeTabId === "tabArchive") renderArchive();
  if (activeTabId === "tabRank") renderRanking();
  if (activeTabId === "tabAlt") loadAlternatives();
  if (activeTabId === "tabPantry") renderPantry();
}

function bindTabs() {
  ensurePantryTabAndView();
  TABS.forEach(([tabId]) => {
    const el = $(tabId);
    if (el && !el.dataset.tabBound) {
      el.dataset.tabBound = "1";
      el.onclick = () => switchTab(tabId);
    }
  });
}

bindTabs();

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
  bindTabs();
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
    ? { color: "orange", label: "Giallo / Arancione · dati mancanti", reason: "Carboidrati e zuccheri non dichiarati." }
    : dScore >= 3
      ? { color: "red", label: "Rosso · carico elevato", reason: `${fmt(pCarbs)} carboidrati e ${fmt(pSugars)} zuccheri nella porzione.` }
      : dScore >= 1
        ? { color: "orange", label: "Giallo / Arancione · moderato", reason: `${fmt(pCarbs)} carboidrati, ${fmt(pSugars)} zuccheri nella porzione.` }
        : (hasKnownAlcohol || missingAlcoholOnAlcoholic)
          ? {
              color: "orange",
              label: "Giallo / Arancione · alcol da valutare",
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
      label: "Giallo / Arancione · gradazione n.d.",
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
      label: "Giallo / Arancione · attenzione",
      reason: "Valori intermedi di grassi saturi, zuccheri aggiunti o trasformazione."
    };
  } else {
    liver = {
      color: "green",
      label: "Verde · favorevole",
      reason: "Nessuna criticità rilevante su saturi, zuccheri aggiunti o alcol."
    };
  }

  const additives =
