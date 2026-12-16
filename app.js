const $ = id => document.getElementById(id);
const STORAGE_KEY = "spesa_consapevole_archive_v3";
const LEGACY_STORAGE_KEYS = ["spesa_consapevole_archive_v2", "spesa_consapevole_archive_v1", "spesa_consapevole_archive"];
const LAST_STORE_KEY = "spesa_consapevole_last_store_v1";
const PANTRY_KEY = "spesa_consapevole_pantry_v1";
const SECTION_ORDER = [
  "Frutta e Verdura",
  "Pasta, pane e derivati",
  "Legumi",
  "Carne e Salumi",
  "Pesce e prodotti ittici",
  "Latticini, Formaggi e uova",
  "Alternative vegetali",
  "Frutta secca",
  "Condimenti, Oli e Spezie",
  "Dolci, Snack e Colazione",
  "Bevande",
  "Conserve e Piatti pronti",
  "Altro"
];
const PANTRY_ESSENTIALS = [
  {
    id: "p_pesce_azzurro",
    area: "1. Dispensa a lunga conservazione",
    name: "Pesce azzurro e ittici: sgombro, tonno al naturale, sardine, alici, merluzzo, nasello, salmone, gamberi",
    note: "Basi proteiche per ricette rapide di pranzo o cena, con Omega-3 utili per il fegato."
  },
  {
    id: "p_legumi_vetro",
    area: "1. Dispensa a lunga conservazione",
    name: "Legumi già cotti o secchi: ceci, lenticchie, fagioli cannellini, borlotti, piselli",
    note: "Aggiungono fibre e proteine per moderare il picco glicemico nei piatti unici."
  },
  {
    id: "p_semi_frutta_secca",
    area: "1. Dispensa a lunga conservazione",
    name: "Semi oleosi e frutta secca al naturale (non salata): noci, mandorle, nocciole, semi di chia, lino o zucca",
    note: "Ideali su yogurt, avena o insalate per aumentare sazietà e grassi insaturi."
  },
  {
    id: "p_cereali_integrali",
    area: "1. Dispensa a lunga conservazione",
    name: "Pasta (inclusa pasta integrale o di legumi), pasta fresca/surgelata, riso Basmati/Venere, pane o pane di segale, farina integrale/avena, fiocchi d'avena",
    note: "Porzioni misurate e preferenza per integrali e legumi."
  },
  {
    id: "p_conserve_dispensa",
    area: "1. Dispensa a lunga conservazione",
    name: "Conserve e condimenti: passata e polpa di pomodoro, concentrato, sughi/pesto, olive, carciofi, melanzane, sottaceti/agrodolci, olio EVO, aceto, limone, cacao amaro, cannella, curcuma, erbe aromatiche",
    note: "Tutti gli ingredienti base di dispensa usati per insaporire e preparare le ricette."
  },
  {
    id: "f_verdure_barriera",
    area: "2. Frigorifero (spesa fresca)",
    name: "Verdure fresche: finocchi, radicchio, rucola, lattuga, zucchine, broccoli, cavolfiori, carote, pomodorini, spinaci",
    note: "Le fibre delle verdure aiutano a contenere la risposta glicemica."
  },
  {
    id: "f_latticini_uova",
    area: "2. Frigorifero (spesa fresca)",
    name: "Latticini e uova: latte, latte vegetale senza zuccheri, yogurt bianco/greco senza zuccheri, kefir, ricotta, fiocchi di latte, stracchino/certosa/mozzarella, uova",
    note: "Basi proteiche per colazioni, spuntini o secondi piatti."
  }
];
const METABOLIC_RECIPES = [
  {
    id: "c_yogurt_caffe_cannella",
    title: "Yogurt bianco naturale o greco con caffè/cacao amaro e noci",
    meal: "colazione",
    minutes: 5,
    ingredients: "150 g di yogurt bianco naturale o greco senza zuccheri aggiunti, 1 cucchiaino di cacao amaro o caffè, 2 gherigli di noce, cannella.",
    steps: "Mescola lo yogurt con cacao o caffè e cannella, poi aggiungi le noci tritate.",
    metabolicNote: "Senza zuccheri aggiunti, con proteine e grassi buoni."
  },
  {
    id: "c_avena_latte_mandorle",
    title: "Porridge d'avena con latte o bevanda vegetale senza zuccheri e mandorle",
    meal: "colazione",
    minutes: 8,
    ingredients: "40 g di fiocchi d'avena, 150 ml di latte o latte vegetale senza zuccheri, 6 mandorle, cannella.",
    steps: "Cuoci i fiocchi d'avena con il liquido per qualche minuto e completa con mandorle e cannella.",
    metabolicNote: "Fibre solubili dell'avena utili per il controllo glicemico."
  },
  {
    id: "c_uova_pane_segale_pomodorini",
    title: "Uova strapazzate con pomodorini e una fetta di pane di segale",
    meal: "colazione",
    minutes: 7,
    ingredients: "2 uova, 80 g di pomodorini, 1 fetta di pane di segale, 1 cucchiaino di olio EVO, erbe aromatiche.",
    steps: "Rosola i pomodorini con poco olio EVO, unisci le uova sbattute e accompagna con il pane.",
    metabolicNote: "Colazione salata proteica a basso carico glicemico."
  },
  {
    id: "c_kefir_semi_chia",
    title: "Kefir bianco naturale con semi di chia o lino e nocciole",
    meal: "colazione",
    minutes: 5,
    ingredients: "170 ml di kefir bianco senza zuccheri, 1 cucchiaino di semi di chia o lino, 4 nocciole.",
    steps: "Versa il kefir in una ciotola, aggiungi i semi e le nocciole spezzettate.",
    metabolicNote: "Fermenti, fibre e grassi insaturi senza zuccheri aggiunti."
  },
  {
    id: "c_ricotta_cacao_mandorle",
    title: "Ricotta vaccina fresca con cacao amaro, cannella e mandorle",
    meal: "colazione",
    minutes: 5,
    ingredients: "120 g di ricotta vaccina fresca, 1 cucchiaino di cacao amaro, cannella, 5 mandorle tritate.",
    steps: "Lavora la ricotta con cacao e cannella e rifinisci con le mandorle.",
    metabolicNote: "Buon apporto proteico con pochi zuccheri."
  },
  {
    id: "p_insalata_legumi_tonno",
    title: "Insalata con legumi, tonno al naturale o sgombro e verdure fresche",
    meal: "pranzo",
    minutes: 10,
    ingredients: "100 g di ceci o fagioli sciacquati, 1 scatoletta di tonno al naturale o sgombro, verdure miste, 1 cucchiaio di olio EVO, limone o aceto.",
    steps: "Riunisci legumi, pesce e verdure in una ciotola e condisci a crudo.",
    metabolicNote: "Fibre e proteine aiutano a contenere il picco glicemico."
  },
  {
    id: "p_pasta_pomodoro_basilico_evo",
    title: "Pasta, ditaloni o conchiglie rigate con passata di pomodoro e olio EVO",
    meal: "pranzo",
    minutes: 12,
    ingredients: "70 g di pasta (conchiglie o ditaloni rigati, meglio integrale), 120 g di passata di pomodoro, 1 cucchiaio di olio EVO, origano o erbe aromatiche.",
    steps: "Scalda la passata con le erbe aromatiche, unisci la pasta cotta al dente e completa con olio EVO a crudo.",
    metabolicNote: "Porzione misurata di pasta abbinata a pomodoro e olio EVO."
  },
  {
    id: "p_riso_basmati_ceci_zucchine",
    title: "Riso Basmati o Venere con ceci e zucchine trifolate",
    meal: "pranzo",
    minutes: 15,
    ingredients: "65 g di riso Basmati o Venere, 90 g di ceci, 150 g di zucchine, 1 cucchiaio di olio EVO, curcuma o pepe.",
    steps: "Cuoci il riso e nel frattempo rosola le zucchine con i ceci; unisci tutto con olio EVO a crudo.",
    metabolicNote: "Abbinamento cereale + legumi + verdure ricco di fibre."
  },
  {
    id: "p_insalata_verdure_fagioli_olive",
    title: "Insalatona con fagioli cannellini, olive, pomodorini e lattuga/rucola",
    meal: "pranzo",
    minutes: 8,
    ingredients: "100 g di fagioli cannellini, 5 olive, pomodorini, lattuga o rucola, 1 cucchiaio di olio EVO, limone.",
    steps: "Mescola tutti gli ingredienti e condisci con limone e olio EVO.",
    metabolicNote: "Piatto fresco con fibre e grassi monoinsaturi."
  },
  {
    id: "p_frittata_zucchine_cipolle_in_padella",
    title: "Frittata al forno o in padella con zucchine e insalata verde",
    meal: "pranzo",
    minutes: 14,
    ingredients: "2 uova, 150 g di zucchine, insalata verde, 1 cucchiaio di olio EVO, erbe aromatiche.",
    steps: "Cuoci le zucchine a rondelle, versa le uova sbattute con le erbe e servi con insalata verde.",
    metabolicNote: "Pasto saziante e a basso impatto glicemico."
  },
  {
    id: "s_pesce_verdure_evo",
    title: "Filetti di pesce (merluzzo, nasello o salmone) con verdure e olio EVO",
    meal: "cena",
    minutes: 12,
    ingredients: "160 g di merluzzo, nasello o salmone, 200 g di broccoli o zucchine, 1 cucchiaio di olio EVO, limone o aceto.",
    steps: "Cuoci pesce e verdure in padella o al forno e completa con olio EVO a crudo.",
    metabolicNote: "Cena leggera con proteine e verdure."
  },
  {
    id: "s_sgombro_finocchi_olive",
    title: "Sgombro con finocchi crudi o cotti e olive",
    meal: "cena",
    minutes: 10,
    ingredients: "120 g di sgombro, 180 g di finocchi, 5 olive, 1 cucchiaio di olio EVO, limone.",
    steps: "Prepara i finocchi a fette sottili o cotti, unisci lo sgombro e le olive e condisci.",
    metabolicNote: "Ottimo profilo lipidico e digestione leggera la sera."
  },
  {
    id: "s_stracchino_o_mozzarella_verdure",
    title: "Stracchino o mozzarella con verdure grigliate/cotte e pane di segale",
    meal: "cena",
    minutes: 10,
    ingredients: "80 g di stracchino o mozzarella, 200 g di verdure (melanzane, zucchine o broccoli), 1 fetta di pane di segale, 1 cucchiaino di olio EVO.",
    steps: "Accompagna le verdure con stracchino o mozzarella e una porzione contenuta di pane di segale.",
    metabolicNote: "Porzione moderata di formaggio inserita in un pasto ricco di fibre."
  },
  {
    id: "s_zuppa_lenticchie_carote_sedano",
    title: "Zuppa di lenticchie e verdure con filo d'olio EVO a crudo",
    meal: "cena",
    minutes: 18,
    ingredients: "90 g di lenticchie, 100 g di carote, 100 g di spinaci o zucchine, 1 cucchiaio di olio EVO, rosmarino o alloro.",
    steps: "Cuoci lenticchie e verdure con aromi e completa a fine cottura con olio EVO a crudo.",
    metabolicNote: "Fibre e proteine vegetali ideali per il pasto serale."
  },
  {
    id: "s_gamberi_o_tonno_verdure_cotte",
    title: "Gamberi o tonno al naturale con carciofi o broccoli e olio EVO",
    meal: "cena",
    minutes: 10,
    ingredients: "150 g di gamberi o 1 scatoletta di tonno al naturale, 180 g di carciofi o broccoli, 1 cucchiaio di olio EVO, limone.",
    steps: "Salta brevemente i carciofi o broccoli con il pesce e condisci con limone e olio EVO.",
    metabolicNote: "Secondo piatto magro e saziante per la cena."
  },
  {
    id: "c_yogurt_greco_semi_zucca",
    title: "Yogurt greco 0% o 2% con semi di zucca e cannella",
    meal: "colazione",
    minutes: 5,
    ingredients: "150 g di yogurt greco bianco senza zuccheri aggiunti, 1 cucchiaio di semi di zucca, cannella in polvere.",
    steps: "Mescola lo yogurt con la cannella e distribuisci sopra i semi di zucca.",
    metabolicNote: "Senza zuccheri aggiunti, con proteine e minerali."
  },
  {
    id: "c_pane_segale_ricotta_pomodoro",
    title: "Pane di segale con ricotta vaccina fresca e origano",
    meal: "colazione",
    minutes: 5,
    ingredients: "2 fette sottili di pane di segale, 90 g di ricotta vaccina fresca, origano, 1 filo d'olio EVO.",
    steps: "Spalma la ricotta sul pane e condisci con origano e un filo d'olio EVO.",
    metabolicNote: "Fibre del pane di segale abbinate alle proteine della ricotta."
  },
  {
    id: "c_uova_sode_finocchi_evo",
    title: "Uova sode con finocchi croccanti e olio EVO",
    meal: "colazione",
    minutes: 10,
    ingredients: "2 uova, 120 g di finocchi a fettine sottili, 1 cucchiaino di olio EVO, limone.",
    steps: "Rassoda le uova e servile con i finocchi conditi con limone e olio EVO.",
    metabolicNote: "Colazione a bassissimo impatto glicemico e molto saziante."
  },
  {
    id: "c_avena_kefir_cacao_noci",
    title: "Fiocchi d'avena a freddo nel kefir con cacao amaro e noci",
    meal: "colazione",
    minutes: 5,
    ingredients: "35 g di fiocchi d'avena, 150 ml di kefir bianco senza zuccheri, 1 cucchiaino di cacao amaro, 2 noci.",
    steps: "Unisci fiocchi d'avena, kefir e cacao amaro, lascia riposare qualche minuto e aggiungi le noci.",
    metabolicNote: "Beta-glucani dell'avena e fermenti senza zuccheri aggiunti."
  },
  {
    id: "c_fiocchi_latte_mandorle_caffè",
    title: "Fiocchi di latte magri con mandorle tritate e caffè amaro",
    meal: "colazione",
    minutes: 5,
    ingredients: "130 g di fiocchi di latte, 6 mandorle al naturale, 1 tazzina di caffè senza zucchero.",
    steps: "Versa i fiocchi di latte in una ciotola, aggiungi le mandorle tritate e accompagna con il caffè.",
    metabolicNote: "Quota proteica elevata e zuccheri molto contenuti."
  },
  {
    id: "p_pasta_ceci_rosmarino_evo",
    title: "Pasta o ditaloni con ceci e rosmarino",
    meal: "pranzo",
    minutes: 14,
    ingredients: "65 g di pasta, 100 g di ceci già cotti, rosmarino, 1 cucchiaio di olio EVO, pepe.",
    steps: "Rosola brevemente i ceci con rosmarino e poco olio, unisci la pasta cotta al dente e completa a crudo.",
    metabolicNote: "L'abbinamento legumi e cereali modera la risposta glicemica."
  },
  {
    id: "p_insalata_sgombro_fagioli_rucola",
    title: "Insalata tiepida di sgombro, fagioli borlotti e rucola",
    meal: "pranzo",
    minutes: 10,
    ingredients: "100 g di sgombro, 90 g di fagioli borlotti, rucola, 1 cucchiaio di olio EVO, aceto di mele o limone.",
    steps: "Riunisci sgombro, borlotti e rucola in una ciotola e condisci con olio EVO e limone.",
    metabolicNote: "Piatto unico con fibre, proteine e Omega-3."
  },
  {
    id: "p_riso_venere_zucchine_gamberi",
    title: "Riso Venere con zucchine e gamberi",
    meal: "pranzo",
    minutes: 16,
    ingredients: "65 g di riso Venere, 150 g di zucchine, 140 g di gamberi, 1 cucchiaio di olio EVO, prezzemolo.",
    steps: "Cuoci il riso Venere, salta zucchine e gamberi in padella e unisci tutto con olio EVO a crudo.",
    metabolicNote: "Buon apporto di fibre e proteine magre."
  },
  {
    id: "p_insalata_tonno_carciofi_olive",
    title: "Insalata di tonno al naturale, carciofi, olive e lattuga",
    meal: "pranzo",
    minutes: 8,
    ingredients: "1 scatoletta di tonno al naturale, 120 g di carciofi, 5 olive, lattuga, 1 cucchiaio di olio EVO, limone.",
    steps: "Mescola lattuga, carciofi, olive e tonno sgocciolato e condisci a crudo.",
    metabolicNote: "Pasto leggero e bilanciato con fibre e grassi insaturi."
  },
  {
    id: "p_frittata_broccoli_curcuma_pane",
    title: "Frittata con broccoli e curcuma e una fetta di pane di segale",
    meal: "pranzo",
    minutes: 14,
    ingredients: "2 uova, 160 g di cimette di broccoli, un pizzico di curcuma, 1 fetta di pane di segale, 1 cucchiaio di olio EVO.",
    steps: "Cuoci i broccoli con poco olio e curcuma, versa le uova sbattute e servi con il pane di segale.",
    metabolicNote: "Verdure crucifere e proteine per una sazietà duratura."
  },
  {
    id: "s_merluzzo_pomodorini_olive_evo",
    title: "Merluzzo o nasello al cartoccio o padella con pomodorini e olive",
    meal: "cena",
    minutes: 14,
    ingredients: "160 g di filetti di merluzzo o nasello, 120 g di pomodorini, 5 olive, 1 cucchiaio di olio EVO, origano.",
    steps: "Cuoci il pesce con pomodorini, olive e origano e completa con olio EVO a fine cottura.",
    metabolicNote: "Secondo piatto leggero e adatto alla sera."
  },
  {
    id: "s_sardine_spinaci_limone_evo",
    title: "Sardine con spinaci e limone",
    meal: "cena",
    minutes: 10,
    ingredients: "120 g di sardine, 200 g di spinaci, 1 cucchiaio di olio EVO, succo di limone.",
    steps: "Cuoci brevemente gli spinaci, unisci le sardine e condisci con olio EVO e limone.",
    metabolicNote: "Ricco di Omega-3 e verdure a foglia verde."
  },
  {
    id: "s_mozzarella_pomodori_basilico_verdure",
    title: "Mozzarella con pomodori e verdure cotte",
    meal: "cena",
    minutes: 8,
    ingredients: "100 g di mozzarella, 150 g di pomodori, 150 g di zucchine o melanzane cotte, 1 cucchiaio di olio EVO.",
    steps: "Disponi mozzarella, pomodori e verdure cotte nel piatto e condisci con olio EVO.",
    metabolicNote: "Porzione controllata di latticini inserita con abbondanti verdure."
  },
  {
    id: "s_zuppa_fagioli_cannellini_cavolfiore",
    title: "Zuppa di fagioli cannellini e cavolfiore con olio EVO",
    meal: "cena",
    minutes: 16,
    ingredients: "90 g di fagioli cannellini, 150 g di cavolfiore, 1 cucchiaio di olio EVO, rosmarino o alloro.",
    steps: "Cuoci il cavolfiore e unisci i fagioli con aromi, completando con un giro d'olio EVO a crudo.",
    metabolicNote: "Fibre e proteine vegetali per un pasto serale equilibrato."
  },
  {
    id: "s_alici_o_tonno_finocchi_gratin_leggero",
    title: "Alici o tonno con finocchi e erbe aromatiche",
    meal: "cena",
    minutes: 12,
    ingredients: "120 g di alici o 1 scatoletta di tonno al naturale, 180 g di finocchi, 1 cucchiaio di olio EVO, erbe aromatiche.",
    steps: "Prepara i finocchi cotti o crudi a fettine, unisci il pesce e condisci con erbe e olio EVO.",
    metabolicNote: "Cena leggera con buon profilo proteico."
  }
];
let stream = null, timer = null, detector = null;
let currentProduct = null;
let currentEntryId = null;
let selectedIds = new Set();
let isStartingScan = false;
let pantryFilter = "all";
let recipeMealFilter = "colazione";
let archiveSortMode = "genre";
let manualSaveFeedback = "";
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
  ["tabPantry", "viewPantry"],
  ["tabRecipes", "viewRecipes"]
];
function resolveGenre(p) {
  return typeof detectProductGenre === "function" ? detectProductGenre(p) : "Altro";
}
function resolveSubGenreRank(genre, p) {
  return typeof getSubGenreRank === "function" ? getSubGenreRank(genre, p) : 50;
}
function ensureExtraTabsAndViews() {
  const tabAlt = $("tabAlt");
  const tabBar = tabAlt?.parentElement;
  const viewAlt = $("viewAlt");
  const container = viewAlt?.parentElement;
  if (tabBar && !$("tabPantry")) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "tabPantry";
    btn.className = tabAlt.className.replace(/\bactive\b/g, "").trim();
    btn.textContent = "Dispensa";
    tabBar.appendChild(btn);
  }
  if (tabBar && !$("tabRecipes")) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "tabRecipes";
    btn.className = tabAlt.className.replace(/\bactive\b/g, "").trim();
    btn.textContent = "Ricette";
    tabBar.appendChild(btn);
  }
  if (container && !$("viewPantry")) {
    const sec = document.createElement("section");
    sec.id = "viewPantry";
    sec.className = `${viewAlt.className} hidden`.trim();
    sec.innerHTML = `
      <div class="card">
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
        <div id="pantryList"></div>
      </div>`;
    container.appendChild(sec);
  }
  if (container && !$("viewRecipes")) {
    const sec = document.createElement("section");
    sec.id = "viewRecipes";
    sec.className = `${viewAlt.className} hidden`.trim();
    sec.innerHTML = `
      <div class="card">
        <div style="margin-bottom:10px">
          <h2 style="margin:0">Ricette · Diabete Tipo 2 &amp; Fegato Grasso</h2>
          <div class="muted" style="margin-top:3px;line-height:1.4">
            Scegli Colazione, Pranzo o Cena per vedere idee rapide con ingredienti reperibili al supermercato.
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">
          <button type="button" class="btn secondary recipe-meal-filter active" data-rmeal="colazione" style="padding:6px 10px;font-size:0.85rem">Colazione</button>
          <button type="button" class="btn secondary recipe-meal-filter" data-rmeal="pranzo" style="padding:6px 10px;font-size:0.85rem">Pranzo</button>
          <button type="button" class="btn secondary recipe-meal-filter" data-rmeal="cena" style="padding:6px 10px;font-size:0.85rem">Cena</button>
        </div>
        <div id="recipesList"></div>
      </div>`;
    container.appendChild(sec);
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
  document.querySelectorAll(".recipe-meal-filter").forEach(btn => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = "1";
    btn.onclick = () => {
      recipeMealFilter = btn.dataset.rmeal || "colazione";
      document.querySelectorAll(".recipe-meal-filter").forEach(b => {
        b.classList.toggle("active", b.dataset.rmeal === recipeMealFilter);
      });
      renderRecipes();
    };
  });
}
function renderRecipes() {
  ensureExtraTabsAndViews();
  const listEl = $("recipesList");
  if (!listEl) return;
  const mealLabels = { colazione: "Colazione", pranzo: "Pranzo", cena: "Cena" };
  const activeMeal = mealLabels[recipeMealFilter] ? recipeMealFilter : "colazione";
  const items = METABOLIC_RECIPES.filter(r => r.meal === activeMeal);
  listEl.innerHTML = items.map(r => `
    <div class="traffic-card" style="margin-bottom:10px;border-left:4px solid #0d9488">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px">
        <div class="traffic-heading">${esc(r.title)}</div>
        <span class="badge green">${r.minutes} min</span>
      </div>
      <p style="margin:6px 0 4px"><b>Ingredienti:</b> ${esc(r.ingredients)}</p>
      <p style="margin:4px 0"><b>Preparazione:</b> ${esc(r.steps)}</p>
      <div class="muted" style="margin-top:4px;font-size:0.86rem">${esc(r.metabolicNote)}</div>
    </div>`).join("");
}
function deleteArchiveItemsByIds(idsToDelete) {
  const idSet = new Set(Array.from(idsToDelete).map(String));
  if (!idSet.size) return;
  const nextArchive = getArchive().filter(x => !idSet.has(String(x.id)));
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextArchive));
    LEGACY_STORAGE_KEYS.forEach(k => {
      try {
        const rawOld = localStorage.getItem(k);
        if (rawOld) {
          const filteredOld = normalizeArchiveItems(JSON.parse(rawOld)).filter(x => !idSet.has(String(x.id)));
          localStorage.setItem(k, JSON.stringify(filteredOld));
        }
      } catch (e) {}
    });
  } catch (e) {}
  idSet.forEach(id => selectedIds.delete(id));
  if (selectedIds.size < 2) {
    $("compareBox")?.classList.add("hidden");
  }
  renderArchive();
}
function ensureArchiveActionButtons() {
  const archiveList = $("archiveList");
  if (!archiveList) return;
  if (!$("deleteSelectedBtn")) {
    const cmpBtn = $("compareBtn");
    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.id = "deleteSelectedBtn";
    delBtn.className = "btn secondary hidden";
    delBtn.style.padding = "6px 10px";
    delBtn.style.fontSize = "0.85rem";
    delBtn.textContent = "Elimina selezionati (0)";
    if (cmpBtn && cmpBtn.parentElement) {
      cmpBtn.parentElement.insertBefore(delBtn, cmpBtn.nextSibling);
    } else {
      archiveList.parentElement.insertBefore(delBtn, archiveList);
    }
    delBtn.onclick = () => {
      if (!selectedIds.size) return;
      const count = selectedIds.size;
      if (!confirm(`Vuoi eliminare ${count} ${count === 1 ? "prodotto selezionato" : "prodotti selezionati"} dall'archivio?`)) {
        return;
      }
      deleteArchiveItemsByIds(selectedIds);
    };
  }
  if (!$("archiveSortBar")) {
    const bar = document.createElement("div");
    bar.id = "archiveSortBar";
    bar.style.display = "flex";
    bar.style.flexWrap = "wrap";
    bar.style.gap = "6px";
    bar.style.marginBottom = "10px";
    bar.innerHTML = `
      <button type="button" id="sortByGenreBtn" class="btn secondary active" style="padding:6px 10px;font-size:0.85rem">Ordina per sezione</button>
      <button type="button" id="sortByMeritBtn" class="btn secondary" style="padding:6px 10px;font-size:0.85rem">Ordina per merito</button>`;
    archiveList.parentElement.insertBefore(bar, archiveList);
    $("sortByGenreBtn").onclick = () => {
      archiveSortMode = "genre";
      $("sortByGenreBtn").classList.add("active");
      $("sortByMeritBtn").classList.remove("active");
      renderArchive();
    };
    $("sortByMeritBtn").onclick = () => {
      archiveSortMode = "merit";
      $("sortByMeritBtn").classList.add("active");
      $("sortByGenreBtn").classList.remove("active");
      renderArchive();
    };
  }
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
  ensureExtraTabsAndViews();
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
  listEl.innerHTML = filtered.map(item => {
    const isChecked = checkedSet.has(item.id);
    return `
      <label class="archive-item" style="cursor:pointer;gap:10px;${isChecked ? "opacity:0.75" : ""}">
        <input type="checkbox" class="pantry-check" data-pid="${esc(item.id)}" ${isChecked ? "checked" : ""}>
        <div class="archive-body" style="cursor:pointer">
          <b style="${isChecked ? "text-decoration:line-through" : ""}">${esc(item.name)}</b>
          <div class="muted" style="margin-top:3px;line-height:1.4">${esc(item.note)}</div>
        </div>
      </label>`;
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
  ensureExtraTabsAndViews();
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
  if (activeTabId === "tabRecipes") renderRecipes();
}
function bindTabs() {
  ensureExtraTabsAndViews();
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
if ($("packWeight")) {
  $("packWeight").addEventListener("input", () => {
    updateUnitPriceNote();
    if (currentProduct) renderSameCodeArchiveBanner(currentProduct);
  });
}
if ($("priceInput")) {
  $("priceInput").addEventListener("input", () => {
    updateUnitPriceNote();
    if (currentProduct) renderSameCodeArchiveBanner(currentProduct);
  });
}
if ($("storeInput")) {
  $("storeInput").addEventListener("input", () => {
    const s = $("storeInput").value.trim();
    if (s) {
      try { localStorage.setItem(LAST_STORE_KEY, s); } catch (e) {}
    }
    if (currentProduct) renderSameCodeArchiveBanner(currentProduct);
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
function extractProductAdditives(p) {
  const foundMap = new Map();
  const tags = Array.isArray(p?.additives_tags) ? p.additives_tags : [];
  for (const t of tags) {
    const info = safeClassifyAdditive(t);
    if (!info) continue;
    const key = info.code && info.code !== "ADD" ? info.code : (info.name || "ADD");
    foundMap.set(key, info);
  }
  const ingRaw = `${p?.ingredients_text_it || ""} ${p?.ingredients_text || ""} ${p?.ingredients_text_de || ""}`;
  const eMatches = ingRaw.toUpperCase().match(/\bE\s*[-–]?\s*\d{3,4}[A-Z]?\b/g) || [];
  for (const rawCode of eMatches) {
    const cleanCode = rawCode.replace(/[^A-Z0-9]/g, "");
    if (!foundMap.has(cleanCode)) {
      foundMap.set(cleanCode, safeClassifyAdditive(cleanCode));
    }
  }
  const nameRules = [
    { rx: /\bnitrito di sodio\b/i, code: "E250" },
    { rx: /\bnitrato di potassio\b/i, code: "E252" },
    { rx: /\bcaramello all['’]ammonio\b/i, code: "E150C" },
    { rx: /\bcaramello solfito[- ]ammoniacale\b/i, code: "E150D" },
    { rx: /\bdifosfat[oi]\b/i, code: "E450" },
    { rx: /\btrifosfat[oi]\b/i, code: "E451" },
    { rx: /\bpolifosfat[oi]\b/i, code: "E452" },
    { rx: /\bsorbato di potassio\b/i, code: "E202" },
    { rx: /\bacido sorbic[oa]\b/i, code: "E200" },
    { rx: /\bacetat[oi] di sodio\b|\bdiacetato di sodio\b/i, code: "E262" },
    { rx: /\blecitin[ae]\b/i, code: "E322" },
    { rx: /\bacido citrico\b/i, code: "E330" },
    { rx: /\bacido ascorbico\b/i, code: "E300" },
    { rx: /\bcarragenina\b/i, code: "E407" },
    { rx: /\bgomma di xantano|xantano\b/i, code: "E415" },
    { rx: /\bpectin[ae]\b/i, code: "E440" },
    { rx: /\bmono[- ]?e digliceridi\b/i, code: "E471" },
    { rx: /\bacesulfame\b/i, code: "E950" },
    { rx: /\baspartame\b/i, code: "E951" },
    { rx: /\bsucralosio\b/i, code: "E955" },
    { rx: /\bglicosidi steviolici|stevia\b/i, code: "E960" }
  ];
  for (const rule of nameRules) {
    if (rule.rx.test(ingRaw) && !foundMap.has(rule.code)) {
      foundMap.set(rule.code, safeClassifyAdditive(rule.code));
    }
  }
  return Array.from(foundMap.values());
}
function formatAdditivesInline(p, ev, compact = false) {
  const list = Array.isArray(ev?.additives) ? ev.additives : extractProductAdditives(p);
  const ingRaw = `${p?.ingredients_text_it || ""} ${p?.ingredients_text || ""}`.trim();
  if (!list.length) {
    return ingRaw
      ? "Nessun additivo"
      : (compact ? "Nessun additivo (ingr. n.d.)" : 'Nessun additivo rilevato <small class="muted">(ingredienti non presenti)</small>');
  }
  const highRisk = list.filter(a => a && a.risk === "high");
  const labels = list.map(a => `${a.code} (${a.name})`).filter(Boolean);
  if (compact) {
    const riskTxt = highRisk.length ? ` · <span style="color:#b91c1c;font-weight:600">Alto rischio: ${esc(highRisk.map(a => a.code).join(", "))}</span>` : "";
    return `${list.length} (${esc(labels.join(", "))})${riskTxt}`;
  }
  const riskNote = highRisk.length > 0
    ? `<br><small style="color:#b91c1c;font-weight:600">Alto rischio: ${highRisk.length} (${esc(highRisk.map(a => a.code).join(", "))})</small>`
    : `<br><small class="muted">Nessuno ad alto rischio</small>`;
  return `<b>${list.length}</b> ${list.length === 1 ? "additivo" : "additivi"}${riskNote}<br><small class="muted">${esc(labels.join(", "))}</small>`;
}
function getEffectiveProductImage(p) {
  if (!p) return "";
  if (p._photoRemoved) return "";
  if (p._customImg) return p._customImg;
  return p.image_front_small_url || p.image_url || "";
}
function compressImageFileToDataUrl(file, maxSide = 480, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Lettura file fallita"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Immagine non valida"));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
function persistCurrentPhotoState() {
  if (!currentProduct) return;
  try {
    const storeVal = $("storeInput")?.value.trim() || "";
    const entryId = currentEntryId || makeEntryId(currentProduct.code, storeVal);
    currentEntryId = entryId;
    const archive = getArchive();
    const idx = archive.findIndex(x => String(x.id) === String(entryId));
    if (idx !== -1) {
      const customImg = currentProduct._photoRemoved ? "" : (currentProduct._customImg || null);
      archive[idx] = {
        ...archive[idx],
        img: getEffectiveProductImage(currentProduct),
        customImg,
        photoRemoved: Boolean(currentProduct._photoRemoved),
        _manualEdited: true,
        raw: currentProduct
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(archive));
    }
  } catch (e) {}
}
function ensurePhotoControls() {
  const imgEl = $("prodImg");
  if (!imgEl || !imgEl.parentElement) return;
  if (!$("photoControlsWrap")) {
    const wrap = document.createElement("div");
    wrap.id = "photoControlsWrap";
    wrap.style.display = "flex";
    wrap.style.flexWrap = "wrap";
    wrap.style.gap = "6px";
    wrap.style.marginTop = "6px";
    wrap.innerHTML = `
      <input type="file" id="customPhotoInput" accept="image/*" style="display:none">
      <button type="button" id="changePhotoBtn" class="btn secondary" style="padding:5px 10px;font-size:0.82rem">Cambia / Aggiungi foto</button>
      <button type="button" id="removePhotoBtn" class="btn secondary" style="padding:5px 10px;font-size:0.82rem">Rimuovi foto</button>`;
    imgEl.parentElement.insertBefore(wrap, imgEl.nextSibling);
    $("changePhotoBtn").onclick = () => {
      $("customPhotoInput")?.click();
    };
    $("customPhotoInput").onchange = async e => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file || !currentProduct) return;
      try {
        const dataUrl = await compressImageFileToDataUrl(file);
        currentProduct._customImg = dataUrl;
        currentProduct._photoRemoved = false;
        manualSaveFeedback = "Foto aggiornata! Premi 'Salva in Archivio' per conservarla.";
        persistCurrentPhotoState();
        renderProduct(currentProduct);
      } catch (err) {
        alert("Impossibile caricare l'immagine selezionata.");
      }
    };
    $("removePhotoBtn").onclick = () => {
      if (!currentProduct) return;
      currentProduct._customImg = null;
      currentProduct._photoRemoved = true;
      currentProduct.image_front_small_url = "";
      currentProduct.image_url = "";
      manualSaveFeedback = "Foto rimossa. Premi 'Salva in Archivio' per conservarla.";
      persistCurrentPhotoState();
      renderProduct(currentProduct);
    };
  }
}
function safeClassifyAdditive(tag) {
  if (typeof classifyAdditive === "function") {
    return classifyAdditive(tag);
  }
  const clean = String(tag || "").replace(/^en:/i, "").trim().toUpperCase();
  return { code: clean || "ADD", name: "Additivo", risk: "limited", label: "Da valutare" };
}
function normalizeStoreKey(store) {
  return String(store || "").trim().toLowerCase().replace(/\s+/g, " ");
}
function makeEntryId(code, store, fallbackIdx = 0) {
  const cleanCode = String(code || "").trim() || `item_${fallbackIdx}`;
  const cleanStore = normalizeStoreKey(store);
  return cleanStore ? `${cleanCode}__${cleanStore}` : cleanCode;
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
  return "";
}
function sanitizeManualOverrides(p, newTitle, newBrand) {
  const prevTitle = String(p.product_name_it || p.product_name || "").trim();
  const titleChanged = Boolean(newTitle && newTitle !== prevTitle);
  if (newTitle) {
    p.product_name_it = newTitle;
    p.product_name = newTitle;
  }
  if (newBrand !== undefined) {
    p.brands = newBrand;
  }
  if (titleChanged) {
    p.categories_tags = [];
    p.ingredients_text_it = "";
    p.ingredients_text = "";
    p.ingredients_text_de = "";
    p.additives_tags = [];
    p.nova_group = null;
    if (!p._customImg) {
      p.image_front_small_url = "";
      p.image_url = "";
      p._photoRemoved = true;
    }
  }
}
function hydrateProductState(rawProd, savedMeta = null, code = "") {
  const isManualEdited = Boolean(
    (savedMeta && savedMeta._manualEdited) ||
    (rawProd && rawProd._manualEdited) ||
    (savedMeta && savedMeta.customNutriments)
  );
  const mergedNut = isManualEdited
    ? { ...((savedMeta && savedMeta.customNutriments) || (rawProd && rawProd.nutriments) || {}) }
    : {
        ...((rawProd && rawProd.nutriments) || {}),
        ...((savedMeta && savedMeta.customNutriments) || {})
      };
  const resolvedTitle =
    (savedMeta && savedMeta.name) ||
    (rawProd && (rawProd.product_name_it || rawProd.product_name)) ||
    "";
  const resolvedBrand =
    (savedMeta && "brand" in savedMeta && savedMeta.brand !== undefined && savedMeta.brand !== "")
      ? savedMeta.brand
      : ((rawProd && rawProd.brands) || "");
  const preservedIngredients =
    (rawProd && (rawProd.ingredients_text_it || rawProd.ingredients_text || rawProd._origIngredientsText)) ||
    (savedMeta && (savedMeta.ingredients_text_it || savedMeta.ingredients_text || savedMeta._origIngredientsText)) ||
    "";
  const preservedAdditivesTags =
    (Array.isArray(rawProd?.additives_tags) && rawProd.additives_tags.length ? rawProd.additives_tags : null) ||
    (Array.isArray(rawProd?._origAdditivesTags) && rawProd._origAdditivesTags.length ? rawProd._origAdditivesTags : null) ||
    (Array.isArray(savedMeta?.additives_tags) && savedMeta.additives_tags.length ? savedMeta.additives_tags : null) ||
    [];

  return {
    ...(rawProd || {}),
    code: String(code || (rawProd && rawProd.code) || (savedMeta && savedMeta.code) || "").trim(),
    product_name_it: resolvedTitle || (rawProd && rawProd.product_name_it) || "",
    product_name: resolvedTitle || (rawProd && rawProd.product_name) || "",
    brands: resolvedBrand,
    categories_tags: isManualEdited ? [] : ((rawProd && rawProd.categories_tags) || []),
    additives_tags: preservedAdditivesTags,
    _origAdditivesTags: preservedAdditivesTags,
    nova_group: isManualEdited ? null : ((rawProd && rawProd.nova_group) ?? null),
    ingredients_text_it: preservedIngredients,
    ingredients_text: preservedIngredients,
    _origIngredientsText: preservedIngredients,
    image_front_small_url: isManualEdited ? "" : ((rawProd && rawProd.image_front_small_url) || ""),
    image_url: isManualEdited ? "" : ((rawProd && rawProd.image_url) || ""),
    _manualDraft: Boolean(rawProd && rawProd._manualDraft),
    _manualEdited: isManualEdited,
    _customImg: (savedMeta && "customImg" in savedMeta) ? savedMeta.customImg : (rawProd && rawProd._customImg) || null,
    _photoRemoved: Boolean((savedMeta && savedMeta.photoRemoved) || (rawProd && rawProd._photoRemoved)),
    nutriments: mergedNut
  };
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
function createManualProductDraft(code) {
  return {
    code,
    product_name: `Prodotto (${code})`,
    product_name_it: `Prodotto (${code})`,
    brands: "",
    quantity: "",
    categories_tags: [],
    nutriments: {
      "energy-kcal_100g": null,
      fat_100g: null,
      "saturated-fat_100g": null,
      carbohydrates_100g: null,
      sugars_100g: null,
      fiber_100g: null,
      proteins_100g: null,
      salt_100g: null,
      alcohol_100g: null
    },
    ingredients_text_it: "",
    _manualDraft: true,
    _manualEdited: false
  };
}
function openSavedArchiveEntry(item, feedbackMsg = "") {
  const prod = hydrateProductState(item.raw, item, item.code);
  currentProduct = prod;
  currentEntryId = item.id;
  manualSaveFeedback = feedbackMsg;
  if ($("barcode")) $("barcode").value = item.code || "";
  if ($("portion")) $("portion").value = item.portion || 100;
  if ($("packWeight")) $("packWeight").value = item.packWeight || parseQuantityGrams(prod);
  if ($("priceInput")) $("priceInput").value = item.price || "";
  if ($("storeInput")) $("storeInput").value = item.store || "";
  switchTab("tabScan");
  renderProduct(currentProduct);
}
async function findProduct(code, savedMeta = null, forceRemote = false) {
  code = String(code).replace(/\s/g, "");
  if (!/^\d{6,14}$/.test(code)) {
    alert("Inserisci un codice numerico valido di 6-14 cifre.");
    return;
  }
  let lastStore = "";
  try { lastStore = localStorage.getItem(LAST_STORE_KEY) || ""; } catch (e) {}
  const activeStore = savedMeta?.store ?? ($("storeInput")?.value.trim() || lastStore);
  const activeStoreKey = normalizeStoreKey(activeStore);
  const allSameCode = getArchive().filter(x => String(x.code || "").trim() === code);
  const exactStoreEntry = savedMeta
    || allSameCode.find(x => normalizeStoreKey(x.store) === activeStoreKey)
    || null;
  const templateEntry = exactStoreEntry || allSameCode[0] || null;

  if (exactStoreEntry && !forceRemote) {
    openSavedArchiveEntry(exactStoreEntry, `Caricato dal tuo Archivio${exactStoreEntry.store ? ` (${exactStoreEntry.store})` : ""}.`);
    return;
  }

  if (templateEntry && !exactStoreEntry && !forceRemote) {
    const clonedProd = hydrateProductState(templateEntry.raw, templateEntry, code);
    currentProduct = clonedProd;
    currentEntryId = makeEntryId(code, activeStore);
    manualSaveFeedback = `Prodotto già in archivio (${templateEntry.store || "altro negozio"}): inserisci prezzo di ${activeStore || "questo negozio"} e premi 'Salva in Archivio' per aggiungerlo senza sostituire l'altro.`;
    if ($("portion")) $("portion").value = templateEntry.portion || 100;
    if ($("packWeight")) $("packWeight").value = templateEntry.packWeight || parseQuantityGrams(clonedProd);
    if ($("priceInput")) $("priceInput").value = "";
    if ($("storeInput")) $("storeInput").value = activeStore;
    switchTab("tabScan");
    renderProduct(currentProduct);
    return;
  }

  currentProduct = null;
  currentEntryId = null;
  manualSaveFeedback = "";
  if (!exactStoreEntry) {
    if ($("packWeight")) $("packWeight").value = "";
    if ($("priceInput")) $("priceInput").value = "";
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
    currentProduct = hydrateProductState({ ...data.product, _manualDraft: false }, exactStoreEntry, code);
    currentEntryId = exactStoreEntry?.id || makeEntryId(code, activeStore);
    if ($("portion")) $("portion").value = exactStoreEntry?.portion || 100;
    if ($("packWeight")) $("packWeight").value = exactStoreEntry?.packWeight || parseQuantityGrams(currentProduct);
    if ($("priceInput")) $("priceInput").value = exactStoreEntry?.price || "";
    if ($("storeInput")) $("storeInput").value = exactStoreEntry?.store ?? activeStore;
    switchTab("tabScan");
    renderProduct(currentProduct);
  } catch (e) {
    if (exactStoreEntry?.raw) {
      openSavedArchiveEntry(exactStoreEntry, "Caricato dall'Archivio locale.");
      return;
    }
    currentProduct = hydrateProductState(createManualProductDraft(code), null, code);
    currentEntryId = makeEntryId(code, activeStore);
    manualSaveFeedback = "Prodotto non trovato online: compila nome, marca, valori e premi 'Salva in Archivio'.";
    if ($("portion")) $("portion").value = 100;
    if ($("packWeight")) $("packWeight").value = "";
    if ($("priceInput")) $("priceInput").value = "";
    if ($("storeInput")) $("storeInput").value = activeStore;
    switchTab("tabScan");
    renderProduct(currentProduct);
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
  const ingText = p.ingredients_text_it || p.ingredients_text || "";
  const kcalDirect = val(n, ["energy-kcal_100g"]);
  const energyKj = val(n, ["energy-kj_100g"]);
  const kcal = kcalDirect !== null ? kcalDirect : (energyKj !== null ? energyKj / 4.184 : null);
  const fat = val(n, ["fat_100g"]);
  const sat = val(n, ["saturated-fat_100g"]);
  const carbs = val(n, ["carbohydrates_100g"]);
  const sugars = val(n, ["sugars_100g"]);
  const fiber = val(n, ["fiber_100g"]);
  const protein = val(n, ["proteins_100g"]);
  const salt = val(n, ["salt_100g"]);
  const added = val(n, ["added-sugars_100g"]);
  const alcohol = val(n, ["alcohol_100g", "alcohol_value", "alcohol"]);
  const nova = val(p, ["nova_group"]);
  const genreLabel = resolveGenre(p);
  const isDrink = genreLabel === "Bevande" || (alcohol !== null && alcohol > 0);
  const hasKnownAlcohol = alcohol !== null && alcohol > 0.5;
  const simpleFood = typeof isSimpleOrWholeFood === "function" ? isSimpleOrWholeFood(p, ingText, carbs, sugars, sat) : false;
  const additives = extractProductAdditives(p);
  const highRiskAdd = additives.filter(a => a.risk === "high").length;
  const pKcal = per(kcal, portion);
  const pFat = per(fat, portion);
  const pSat = per(sat, portion);
  const pCarbs = per(carbs, portion);
  const pSugars = per(sugars, portion);
  const pFiber = per(fiber, portion);
  const pProtein = per(protein, portion);
  const pSalt = per(salt, portion);
  const pAdded = per(added, portion);
  let diabetes;
  if (pCarbs === null && pSugars === null) {
    diabetes = simpleFood
      ? { color: "green", label: "Verde · basso carico glicemico", reason: "Alimento semplice senza zuccheri rilevanti." }
      : { color: "orange", label: "Da verificare in etichetta", reason: "Valori non presenti: puoi salvarlo o compilarli manualmente." };
  } else {
    let dScore = 0;
    if (pCarbs !== null) {
      if (pCarbs > 18) dScore += 2;
      else if (pCarbs > 7) dScore += 1;
    }
    if (pSugars !== null) {
      if (pSugars > 10) dScore += 2;
      else if (pSugars > 4) dScore += 1;
    }
    if (pFiber !== null && pFiber >= 3.5 && dScore > 0) dScore -= 1;
    if (dScore >= 3) {
      diabetes = { color: "red", label: "Rosso · carico elevato", reason: `${fmt(pCarbs)} carboidrati e ${fmt(pSugars)} zuccheri nella porzione.` };
    } else if (dScore >= 1) {
      diabetes = { color: "orange", label: "Giallo · attenzione", reason: `${fmt(pCarbs)} carboidrati e ${fmt(pSugars)} zuccheri nella porzione: quota già da considerare nel pasto.` };
    } else {
      diabetes = { color: "green", label: "Verde · favorevole", reason: `${fmt(pCarbs)} carboidrati e ${fmt(pSugars)} zuccheri nella porzione.` };
    }
  }
  let liver;
  if (hasKnownAlcohol) {
    liver = { color: "red", label: "Rosso · contiene alcol", reason: `Alcol ${fmt(alcohol, "% vol")}: sfavorevole per il fegato grasso.` };
  } else if ((pAdded !== null && pAdded > 10) || (pSat !== null && pSat > 5) || (!simpleFood && nova === 4 && (pSugars ?? 0) > 8)) {
    liver = { color: "red", label: "Rosso · da limitare", reason: "Elevato apporto di zuccheri aggiunti o grassi saturi nella porzione." };
  } else if ((pAdded !== null && pAdded > 5) || (pSat !== null && pSat > 2.2) || (pSugars !== null && pSugars > 7)) {
    liver = {
      color: "orange",
      label: "Giallo · attenzione",
      reason: "Zuccheri o grassi saturi già presenti in quota apprezzabile: meglio non sommarli ad altri extra nello stesso pasto."
    };
  } else if (pCarbs === null && pSugars === null && pSat === null) {
    liver = { color: "orange", label: "Valori non disponibili", reason: "Nessun dato nutrizionale indicato sulla confezione." };
  } else {
    liver = { color: "green", label: "Verde · favorevole", reason: "Nessuna criticità rilevante su zuccheri o grassi saturi." };
  }
  const baseEv = {
    kcal, fat, sat, carbs, sugars, fiber, protein, salt, alcohol,
    pKcal, pFat, pSat, pCarbs, pSugars, pFiber, pProtein, pSalt,
    hasKnownAlcohol, simpleFood,
    diabetes, liver, additives
  };
  const redFlags = typeof analyzeIngredientRedFlags === "function" ? analyzeIngredientRedFlags(p, baseEv) : [];
  const meritReasons = [];
  if (pSugars !== null) {
    if (pSugars > 12) meritReasons.push("Zuccheri > 12 g (-25)");
    else if (pSugars > 7) meritReasons.push("Zuccheri > 7 g (-14)");
    else if (pSugars <= 3) meritReasons.push("Zuccheri ≤ 3 g (+8)");
  }
  if (pCarbs !== null) {
    if (pCarbs > 25) meritReasons.push("Carboidrati > 25 g (-18)");
    else if (pCarbs > 14) meritReasons.push("Carboidrati > 14 g (-8)");
  }
  if (pFiber !== null && pFiber >= 3) meritReasons.push("Fibre ≥ 3 g (+7)");
  if (pSat !== null) {
    if (pSat > 4) meritReasons.push("Saturi > 4 g (-16)");
    else if (pSat > 2) meritReasons.push("Saturi > 2 g (-7)");
    else if (pSat <= 1) meritReasons.push("Saturi ≤ 1 g (+5)");
  }
  if (pSalt !== null && pSalt > 1) meritReasons.push("Sale > 1 g (-8)");
  if (highRiskAdd > 0) meritReasons.push(`Additivi alto rischio (${highRiskAdd}) (-${18 * highRiskAdd})`);
  if (hasKnownAlcohol) meritReasons.push("Alcol (-35)");
  if (simpleFood) meritReasons.push("Alimento semplice (+6)");

  const rankPoints = typeof computeMeritScore === "function"
    ? computeMeritScore({
        product: p,
        ingText,
        carbs, sugars, fiber, sat, salt,
        pCarbs, pSugars, pFiber, pSat, pSalt,
        highRiskAdd,
        additivesCount: additives.length,
        isSimpleFood: simpleFood,
        hasKnownAlcohol
      })
    : 50;
  let rankColor = "green";
  let rankText = `Verde · Favorevole (${rankPoints}/100)`;
  if (diabetes.color === "red" || liver.color === "red" || highRiskAdd > 0 || hasKnownAlcohol) {
    rankColor = "red";
    rankText = `Rosso · Da limitare (${rankPoints}/100)`;
  } else if (diabetes.color === "orange" || liver.color === "orange") {
    rankColor = "orange";
    rankText = `Giallo · Attenzione (${rankPoints}/100)`;
  }
  const factors = [];
  if (pSugars !== null) {
    factors.push({
      name: "Zuccheri nella porzione",
      valueText: fmt(pSugars),
      positive: pSugars <= 4,
      pct: Math.min(100, Math.round((pSugars / 15) * 100)),
      minLabel: "0 g", midLabel: "5 g", maxLabel: "15+ g",
      note: "Gli zuccheri semplici influiscono direttamente su glicemia e fegato."
    });
  }
  if (pCarbs !== null) {
    factors.push({
      name: "Carboidrati totali nella porzione",
      valueText: fmt(pCarbs),
      positive: pCarbs <= 12,
      pct: Math.min(100, Math.round((pCarbs / 30) * 100)),
      minLabel: "0 g", midLabel: "15 g", maxLabel: "30+ g",
      note: "Da valutare insieme a fibre e abbinamenti del pasto."
    });
  }
  if (pFiber !== null) {
    factors.push({
      name: "Fibre nella porzione",
      valueText: fmt(pFiber),
      positive: pFiber >= 3,
      pct: Math.max(0, Math.min(100, Math.round(100 - (pFiber / 8) * 100))),
      minLabel: "8+ g", midLabel: "4 g", maxLabel: "0 g",
      note: "Le fibre rallentano l'assorbimento degli zuccheri."
    });
  }
  if (pSat !== null) {
    factors.push({
      name: "Grassi saturi nella porzione",
      valueText: fmt(pSat),
      positive: pSat <= 1.8,
      pct: Math.min(100, Math.round((pSat / 6) * 100)),
      minLabel: "0 g", midLabel: "2 g", maxLabel: "6+ g",
      note: "Importanti da contenere per fegato e profilo lipidico."
    });
  }
  return {
    ...baseEv,
    isDrink,
    rankColor,
    rankText,
    rankPoints,
    meritReasons,
    meritSummary: meritReasons.length ? meritReasons.join(" · ") : "Punteggio base 75/100",
    redFlags,
    factors
  };
}
function renderSameCodeArchiveBanner(p) {
  const resultEl = $("result");
  if (!resultEl) return;
  let banner = $("sameCodeArchiveBanner");
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "sameCodeArchiveBanner";
    const traffic = $("trafficLights");
    if (traffic && traffic.parentNode) {
      traffic.parentNode.insertBefore(banner, traffic);
    } else {
      resultEl.prepend(banner);
    }
  }

  const code = String(p?.code || "").trim();
  if (!code) {
    banner.classList.add("hidden");
    banner.innerHTML = "";
    return;
  }

  const activeStore = $("storeInput")?.value.trim() || "";
  const activeStoreKey = normalizeStoreKey(activeStore);
  const currentEntryKey = currentEntryId || makeEntryId(code, activeStore);
  const matches = getArchive().filter(x =>
    String(x.code || "").trim() === code &&
    String(x.id) !== String(currentEntryKey)
  );

  if (!matches.length) {
    banner.classList.add("hidden");
    banner.innerHTML = "";
    return;
  }

  const portion = Math.max(1, Math.min(2000, Number($("portion")?.value) || 100));
  const curEv = evaluateProduct(p, portion);
  const curPriceRaw = parseFloat($("priceInput")?.value);
  const curWeightRaw = parseFloat($("packWeight")?.value);
  const curPrice = Number.isFinite(curPriceRaw) && curPriceRaw > 0 ? curPriceRaw : null;
  const curWeight = Number.isFinite(curWeightRaw) && curWeightRaw > 0 ? curWeightRaw : null;
  const curUnitPrice = (curPrice && curWeight) ? (curPrice / curWeight) * 1000 : curPrice;

  const candidates = [
    {
      label: activeStore ? `Scansione attuale (${activeStore})` : "Scansione attuale",
      store: activeStore || "Attuale",
      score: curEv.rankPoints,
      price: curPrice,
      unitPrice: curUnitPrice,
      hasWeight: Boolean(curPrice && curWeight),
      isCurrent: true
    },
    ...matches.map(m => {
      const mProd = hydrateProductState(m.raw, m, m.code);
      const mEv = evaluateProduct(mProd, m.portion || portion);
      const mPrice = (typeof m.price === "number" && m.price > 0) ? m.price : (parseFloat(m.price) > 0 ? parseFloat(m.price) : null);
      const mWeight = (typeof m.packWeight === "number" && m.packWeight > 0) ? m.packWeight : null;
      const mUnitPrice = (mPrice && mWeight) ? (mPrice / mWeight) * 1000 : mPrice;
      return {
        label: m.store ? `In Archivio (${m.store})` : "In Archivio",
        store: m.store || "Archivio",
        score: mEv.rankPoints,
        price: mPrice,
        unitPrice: mUnitPrice,
        hasWeight: Boolean(mPrice && mWeight),
        isCurrent: false
      };
    })
  ];

  const sorted = [...candidates].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.unitPrice !== null && b.unitPrice !== null) return a.unitPrice - b.unitPrice;
    if (a.unitPrice !== null) return -1;
    if (b.unitPrice !== null) return 1;
    return 0;
  });

  const best = sorted[0];
  const second = sorted[1];
  let verdict = "";
  if (best.score > second.score) {
    verdict = `Conviene <b>${esc(best.label)}</b> per qualità nutrizionale migliore (<b>${best.score}/100</b> contro ${second.score}/100).`;
  } else if (best.unitPrice !== null && second.unitPrice !== null && Math.abs(best.unitPrice - second.unitPrice) >= 0.01) {
    const unitTag = (best.hasWeight && second.hasWeight) ? "/kg-l" : "";
    const diff = Math.abs(second.unitPrice - best.unitPrice);
    verdict = `Identiche proprietà nutrizionali (<b>${best.score}/100</b>): conviene <b>${esc(best.label)}</b> perché costa meno (<b>${fmtEuro(best.unitPrice)}${unitTag}</b> vs ${fmtEuro(second.unitPrice)}${unitTag}, risparmio ${fmtEuro(diff)}${unitTag}).`;
  } else if (best.unitPrice !== null && second.unitPrice === null) {
    verdict = `Identiche proprietà nutrizionali (<b>${best.score}/100</b>): inserisci anche l'altro prezzo per confrontare quale costa meno.`;
  } else {
    verdict = `Identiche proprietà nutrizionali (<b>${best.score}/100</b>) e stesso prezzo tra le rilevazioni.`;
  }

  const rowsHtml = candidates.map(c => {
    const isBest = c === best;
    const priceTxt = c.price !== null
      ? `${fmtEuro(c.price)}${c.hasWeight ? ` (${fmtEuro(c.unitPrice)}/kg-l)` : ""}`
      : "prezzo n.d.";
    return `<li style="margin:4px 0"><b>${esc(c.label)}:</b> merito <b>${c.score}/100</b> · ${priceTxt}${isBest ? ` <span class="badge green" style="margin-left:4px">Scelta migliore</span>` : ""}</li>`;
  }).join("");

  banner.classList.remove("hidden");
  banner.innerHTML = `
    <div class="traffic-card" style="margin-bottom:10px;border-left:4px solid #0284c7;background:rgba(2,132,199,0.06)">
      <div class="traffic-heading">Confronto automatico con Archivio (stesso codice a barre)</div>
      <p style="margin:6px 0">${verdict}</p>
      <ul style="margin:6px 0 0;padding-left:18px;font-size:0.9rem">${rowsHtml}</ul>
    </div>`;
}
function ensureSmartPanelsContainer() {
  let host = $("smartCoachPanels");
  if (!host && $("result")) {
    host = document.createElement("div");
    host.id = "smartCoachPanels";
    host.style.marginTop = "14px";
    const traffic = $("trafficLights");
    if (traffic && traffic.parentNode) {
      traffic.parentNode.insertBefore(host, traffic.nextSibling);
    } else {
      $("result").appendChild(host);
    }
  }
  return host;
}
function renderManualNutrientsEditor(p) {
  const n = p.nutriments || {};
  const kcalDirect = val(n, ["energy-kcal_100g"]);
  const energyKj = val(n, ["energy-kj_100g"]);
  const kcalVal = kcalDirect !== null ? Math.round(kcalDirect * 10) / 10 : (energyKj !== null ? Math.round((energyKj / 4.184) * 10) / 10 : null);
  const fatVal = val(n, ["fat_100g"]);
  const satVal = val(n, ["saturated-fat_100g"]);
  const cVal = val(n, ["carbohydrates_100g"]);
  const sVal = val(n, ["sugars_100g"]);
  const fVal = val(n, ["fiber_100g"]);
  const protVal = val(n, ["proteins_100g"]);
  const saltVal = val(n, ["salt_100g"]);
  const alcVal = val(n, ["alcohol_100g", "alcohol_value", "alcohol"]);
  const titleVal = p.product_name_it || p.product_name || "";
  const brandVal = p.brands || "";
  const statusNote = p._manualEdited
    ? `<div style="margin-top:6px;font-size:0.85rem;font-weight:600;color:#0d9488">Dati personalizzati attivi (il database online non li sovrascriverà).</div>`
    : `<div class="muted" style="margin-top:6px;font-size:0.84rem">Se il database online associa un prodotto sbagliato, correggi nome, marca e valori per 100 g qui sotto e premi "Aggiorna e salva scheda" oppure "Salva in Archivio".</div>`;
  const feedbackHtml = manualSaveFeedback
    ? `<div style="margin-top:8px;padding:6px 8px;border-radius:6px;background:rgba(13,148,136,0.12);font-size:0.86rem;font-weight:600">${esc(manualSaveFeedback)}</div>`
    : "";
  return `
    <div id="manualNutrientsBox" class="traffic-card" style="margin-bottom:10px;border-left:4px solid #475569">
      <div class="traffic-heading">Tipo, Marca &amp; Valori Nutrizionali (per 100 g / 100 ml)</div>
      ${statusNote}
      <div style="margin-top:8px;display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px">
        <label style="font-size:0.82rem">Tipo / Nome prodotto<br><input id="edTitle" type="text" value="${esc(titleVal)}" placeholder="Es. Yogurt Zero al Caffè" style="width:100%"></label>
        <label style="font-size:0.82rem">Marca / Provenienza<br><input id="edBrand" type="text" value="${esc(brandVal)}" placeholder="Marca" style="width:100%"></label>
      </div>
      <div style="margin-top:8px;display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px">
        <label style="font-size:0.82rem">Energia kcal<br><input id="edKcal" type="number" step="0.1" value="${kcalVal ?? ""}" style="width:100%"></label>
        <label style="font-size:0.82rem">Grassi g<br><input id="edFat" type="number" step="0.1" value="${fatVal ?? ""}" style="width:100%"></label>
        <label style="font-size:0.82rem">di cui grassi saturi g<br><input id="edSat" type="number" step="0.1" value="${satVal ?? ""}" style="width:100%"></label>
        <label style="font-size:0.82rem">Carboidrati g<br><input id="edCarbs" type="number" step="0.1" value="${cVal ?? ""}" style="width:100%"></label>
        <label style="font-size:0.82rem">di cui zuccheri g<br><input id="edSugars" type="number" step="0.1" value="${sVal ?? ""}" style="width:100%"></label>
        <label style="font-size:0.82rem">Fibre g<br><input id="edFiber" type="number" step="0.1" value="${fVal ?? ""}" style="width:100%"></label>
        <label style="font-size:0.82rem">Proteine g<br><input id="edProtein" type="number" step="0.1" value="${protVal ?? ""}" style="width:100%"></label>
        <label style="font-size:0.82rem">Sale g<br><input id="edSalt" type="number" step="0.01" value="${saltVal ?? ""}" style="width:100%"></label>
        <label style="font-size:0.82rem">Gradazione alcolica % vol<br><input id="edAlcohol" type="number" step="0.1" min="0" max="100" value="${alcVal ?? ""}" style="width:100%"></label>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">
        <button type="button" id="applyManualNutrientsBtn" class="btn secondary" style="padding:6px 12px;font-size:0.85rem">Aggiorna e salva scheda</button>
        <button type="button" id="reloadRemoteBtn" class="btn secondary" style="padding:6px 12px;font-size:0.85rem">Ricarica dati online</button>
      </div>
      ${feedbackHtml}
    </div>`;
}
function buildCustomNutrientsSnapshot(p) {
  const n = p.nutriments || {};
  const alc = val(n, ["alcohol_100g", "alcohol_value", "alcohol"]);
  if (!p._manualEdited && alc === null) return null;
  return {
    "energy-kcal_100g": n["energy-kcal_100g"] ?? null,
    fat_100g: n.fat_100g ?? null,
    "saturated-fat_100g": n["saturated-fat_100g"] ?? null,
    carbohydrates_100g: n.carbohydrates_100g ?? null,
    sugars_100g: n.sugars_100g ?? null,
    fiber_100g: n.fiber_100g ?? null,
    proteins_100g: n.proteins_100g ?? null,
    salt_100g: n.salt_100g ?? null,
    alcohol_100g: alc
  };
}
function bindManualNutrientsEvents() {
  const applyBtn = $("applyManualNutrientsBtn");
  if (applyBtn) {
    applyBtn.onclick = () => {
      if (!currentProduct) return;
      const newTitle = $("edTitle") ? $("edTitle").value.trim() : "";
      const newBrand = $("edBrand") ? $("edBrand").value.trim() : undefined;
      sanitizeManualOverrides(currentProduct, newTitle, newBrand);
      const parseOpt = id => {
        const raw = $(id)?.value;
        if (raw === undefined || String(raw).trim() === "") return null;
        const num = Number(String(raw).replace(",", "."));
        return Number.isFinite(num) ? num : null;
      };
      currentProduct.nutriments = {
        "energy-kcal_100g": parseOpt("edKcal"),
        fat_100g: parseOpt("edFat"),
        "saturated-fat_100g": parseOpt("edSat"),
        carbohydrates_100g: parseOpt("edCarbs"),
        sugars_100g: parseOpt("edSugars"),
        fiber_100g: parseOpt("edFiber"),
        proteins_100g: parseOpt("edProtein"),
        salt_100g: parseOpt("edSalt"),
        alcohol_100g: parseOpt("edAlcohol")
      };
      currentProduct._manualEdited = true;
      try {
        const storeVal = $("storeInput")?.value.trim() || "";
        const entryId = makeEntryId(currentProduct.code, storeVal);
        currentEntryId = entryId;
        const archive = getArchive().filter(x => String(x.id) !== String(entryId));
        const portion = Math.max(1, Math.min(2000, Number($("portion")?.value) || 100));
        const packWeight = parseFloat($("packWeight")?.value) || null;
        const price = parseFloat($("priceInput")?.value) || null;
        const ev = evaluateProduct(currentProduct, portion);
        const genre = resolveGenre(currentProduct);
        const updatedEntry = {
          id: entryId,
          code: currentProduct.code,
          name: currentProduct.product_name_it || currentProduct.product_name || "Prodotto",
          brand: currentProduct.brands || "",
          genre,
          img: getEffectiveProductImage(currentProduct),
          customImg: currentProduct._photoRemoved ? "" : (currentProduct._customImg || null),
          photoRemoved: Boolean(currentProduct._photoRemoved),
          portion,
          packWeight,
          price,
          store: storeVal,
          _manualEdited: true,
          rankColor: ev.rankColor,
          rankText: ev.rankText,
          rankPoints: ev.rankPoints,
          customNutriments: buildCustomNutrientsSnapshot(currentProduct),
          raw: currentProduct
        };
        archive.unshift(updatedEntry);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(archive));
        manualSaveFeedback = storeVal
          ? `Scheda corretta e salvata in Archivio per ${storeVal}!`
          : "Scheda corretta e salvata in Archivio!";
      } catch (e) {
        manualSaveFeedback = "Scheda aggiornata in memoria; premi 'Salva in Archivio'.";
      }
      renderProduct(currentProduct);
    };
  }
  const reloadBtn = $("reloadRemoteBtn");
  if (reloadBtn) {
    reloadBtn.onclick = () => {
      if (!currentProduct?.code) return;
      if (confirm("Vuoi scaricare di nuovo i dati originali da Open Food Facts per questo codice?")) {
        findProduct(currentProduct.code, null, true);
      }
    };
  }
}
function renderSmartCoachPanels(p, ev, portion) {
  const host = ensureSmartPanelsContainer();
  if (!host) return;
  let extraHtml = "";
  try {
    const advice = typeof buildPortionAndTherapyAdvice === "function"
      ? buildPortionAndTherapyAdvice(p, ev, portion)
      : null;
    const tailoredPlan = typeof buildTailoredProductPlan === "function"
      ? buildTailoredProductPlan(p, ev, portion)
      : null;
    const catKey = typeof detectProductCategoryKey === "function"
      ? detectProductCategoryKey(p)
      : "general";
    const curatedAlts = (typeof ITALIAN_SUPERMARKET_ALTERNATIVES !== "undefined"
      ? (ITALIAN_SUPERMARKET_ALTERNATIVES[catKey] || ITALIAN_SUPERMARKET_ALTERNATIVES.general)
      : []).slice(0, 3);
    const portionHtml = advice ? `
      <div class="traffic-card" style="margin-bottom:10px;border-left:4px solid #2563eb">
        <div class="traffic-heading">Porzione &amp; Zuccheri</div>
        <p style="margin:6px 0">${advice.sugarSentence}</p>
        <p style="margin:6px 0">${advice.portionSentence}</p>
        <p class="hint" style="margin:6px 0 0">${esc(advice.therapyNote)}</p>
      </div>` : "";
    const flagsHtml = ev.redFlags.length ? `
      <div class="traffic-card" style="margin-bottom:10px;border-left:4px solid #dc2626">
        <div class="traffic-heading">Segnalazioni Ingredienti &amp; Valori (${ev.redFlags.length})</div>
        ${ev.redFlags.map(f => `
          <div style="margin-top:8px;padding-top:6px;border-top:1px solid rgba(0,0,0,0.08)">
            <span class="badge ${f.level}" style="margin-bottom:4px"><span class="dot ${f.level}"></span> ${esc(f.title)}</span>
            <p class="traffic-reason" style="margin:4px 0 0">${esc(f.detail)}</p>
          </div>`).join("")}
      </div>` : "";
    const tailoredHtml = tailoredPlan ? `
      <div class="traffic-card" style="margin-bottom:10px;border-left:4px solid #0d9488">
        <div class="traffic-heading">Momento, Abbinamento &amp; Ricetta Rapida</div>
        <p style="margin:6px 0"><b>Momento consigliato:</b> ${esc(tailoredPlan.bestTiming)}</p>
        <div style="margin-top:8px">
          <b>Abbinamento sul prodotto:</b>
          <ul style="margin:4px 0 8px;padding-left:18px">
            ${tailoredPlan.pairingSteps.map(step => `<li style="margin-bottom:4px">${esc(step)}</li>`).join("")}
          </ul>
        </div>
        <div style="padding:8px;border-radius:8px;background:rgba(13,148,136,0.09)">
          <b>${esc(tailoredPlan.recipe.title)}</b>
          <div class="muted" style="margin-top:3px">${esc(tailoredPlan.recipe.steps)}</div>
        </div>
      </div>` : "";
    const showImmediateAlts = ev.rankColor === "red" || ev.rankColor === "orange";
    const immediateAltsHtml = showImmediateAlts ? `
      <div class="traffic-card" style="margin-bottom:10px;border-left:4px solid #16a34a">
        <div class="traffic-heading">Alternative nei Supermercati Italiani</div>
        ${curatedAlts.map((alt, i) => `
          <div style="margin-bottom:8px;padding:8px;border-radius:8px;background:rgba(22,163,74,0.07)">
            <b>${i + 1}. ${esc(alt.name)}</b>
            <div class="muted" style="margin-top:2px">${esc(alt.benefit)}</div>
          </div>`).join("")}
      </div>` : "";
    extraHtml = portionHtml + flagsHtml + tailoredHtml + immediateAltsHtml;
  } catch (e) {
    extraHtml = "";
  }
  host.innerHTML = renderManualNutrientsEditor(p) + extraHtml;
  bindManualNutrientsEvents();
}
function renderProduct(p) {
  const portion = Math.max(1, Math.min(2000, Number($("portion")?.value) || 100));
  const ev = evaluateProduct(p, portion);
  updateUnitPriceNote();
  ensurePhotoControls();
  const genreLabel = resolveGenre(p);
  if ($("name")) $("name").textContent = p.product_name_it || p.product_name || "Prodotto senza nome";
  if ($("brand")) $("brand").textContent = [p.brands, p.quantity, genreLabel, p.code ? `Cod. ${p.code}` : ""].filter(Boolean).join(" · ");
  const imgUrl = getEffectiveProductImage(p);
  if ($("prodImg")) {
    if (imgUrl) {
      $("prodImg").src = imgUrl;
      $("prodImg").classList.remove("hidden");
    } else {
      $("prodImg").removeAttribute("src");
      $("prodImg").classList.add("hidden");
    }
  }
  const badge = $("overallBadge");
  if (badge) {
    badge.className = `badge ${ev.rankColor}`;
    badge.innerHTML = `<span class="dot ${ev.rankColor}"></span> ${ev.rankText}`;
  }
  renderSameCodeArchiveBanner(p);
  if ($("trafficLights")) {
    $("trafficLights").innerHTML = `
      <div class="traffic-card">
        <div class="traffic-heading"><span class="dot ${ev.diabetes.color}"></span> Diabete / Glicemia</div>
        <p class="traffic-status">${ev.diabetes.label}</p>
        <p class="traffic-reason">${esc(ev.diabetes.reason)}</p>
      </div>
      <div class="traffic-card">
        <div class="traffic-heading"><span class="dot ${ev.liver.color}"></span> Fegato grasso</div>
        <p class="traffic-status">${ev.liver.label}</p>
        <p class="traffic-reason">${esc(ev.liver.reason)}</p>
      </div>`;
  }
  renderSmartCoachPanels(p, ev, portion);
  const rows = [
    ["Energia kcal", ev.kcal, "kcal"],
    ["Grassi g", ev.fat, "g"],
    ["di cui grassi saturi g", ev.sat, "g"],
    ["Carboidrati g", ev.carbs, "g"],
    ["di cui zuccheri g", ev.sugars, "g"],
    ["Fibre g", ev.fiber, "g"],
   ["Proteine g", ev.protein, "g"],
    ["Sale g", ev.salt, "g"]
  ];
  if ($("metrics")) {
    $("metrics").innerHTML = rows.map(([label, v, u]) => `
      <div class="metric">
        <small>${label}</small>
        <b>${fmt(per(v, portion), u)}</b>
        <small>su ${portion}g/ml · ${fmt(v, u)} / 100g/ml</small>
      </div>`).join("");

    const ingRaw = `${p?.ingredients_text_it || ""} ${p?.ingredients_text || ""} ${p?.ingredients_text_de || ""} ${p?._origIngredientsText || ""}`.trim();
    const addList = Array.isArray(ev.additives) ? ev.additives : [];
    const addHtml = addList.length
      ? addList.map(a => {
          const color = a.risk === "none" ? "green" : a.risk === "limited" ? "orange" : "red";
          return `<div class="additive-row" style="margin-top:6px">
            <span><b>${esc(a.code)}</b> · ${esc(a.name)}</span>
            <span class="badge ${color}">${esc(a.label)}</span>
          </div>`;
        }).join("")
      : (ingRaw
          ? `<span class="muted">Nessun additivo rilevato.</span>`
          : `<span class="muted">Nessun additivo rilevato (elenco ingredienti non presente).</span>`);

    const perPortionHtml = rows.map(([label, v, u]) => `
      <div style="display:flex;justify-content:space-between;gap:8px;padding:3px 0;border-bottom:1px solid rgba(0,0,0,0.06)">
        <span>${esc(label)}</span>
        <b>${fmt(per(v, portion), u)} / ${portion}g/ml</b>
      </div>`).join("");

    const per100Html = rows.map(([label, v, u]) => `
      <div style="display:flex;justify-content:space-between;gap:8px;padding:3px 0;border-bottom:1px solid rgba(0,0,0,0.06)">
        <span>${esc(label)}</span>
        <b>${fmt(v, u)} / 100g/ml</b>
      </div>`).join("");

    $("metrics").innerHTML += `
      <div class="metric" style="grid-column:1 / -1;text-align:left">
        <small><b>Valori per porzione (${portion} g/ml) &amp; Additivi (${addList.length})</b></small>
        <div style="margin-top:6px;font-size:0.86rem">${perPortionHtml}</div>
        <div style="margin-top:8px">
          <small><b>Additivi / porzione (${addList.length})</b></small>
          <div style="margin-top:4px">${addHtml}</div>
        </div>
      </div>
      <div class="metric" style="grid-column:1 / -1;text-align:left">
        <small><b>Valori per 100 g / 100 ml &amp; Additivi (${addList.length})</b></small>
        <div style="margin-top:6px;font-size:0.86rem">${per100Html}</div>
        <div style="margin-top:8px">
          <small><b>Additivi / 100 g (${addList.length})</b></small>
          <div style="margin-top:4px">${addHtml}</div>
        </div>
      </div>`;
  }
  if ($("scaleDetail")) $("scaleDetail").classList.add("hidden");
  if ($("factorList")) {
    $("factorList").innerHTML = ev.factors.map((f, idx) => `
      <button type="button" class="item-btn" data-fidx="${idx}">
        <span><b>${f.positive ? "Favorevole" : "Da valutare"}:</b> ${esc(f.name)}</span>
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
    $("diabetes").innerHTML = `<p><b>Carboidrati porzione:</b> ${fmt(ev.pCarbs)} (di cui zuccheri ${fmt(ev.pSugars)}, fibre ${fmt(ev.pFiber)}, proteine ${fmt(ev.pProtein)}).</p>`;
  }
  if ($("liver")) {
    $("liver").innerHTML = `<p><b>Grassi porzione:</b> ${fmt(ev.pFat)} (di cui grassi saturi ${fmt(ev.pSat)}). Valutazione calibrata su zuccheri, grassi saturi e qualità degli ingredienti.</p>`;
  }
  const missing = [ev.kcal, ev.fat, ev.sat, ev.carbs, ev.sugars, ev.fiber, ev.protein, ev.salt].filter(x => x === null).length;
  if ($("warning")) {
    $("warning").classList.toggle("hidden", missing < 2 || ev.simpleFood);
    $("warning").textContent = "Valori nutrizionali non presenti o parziali: puoi comunque salvare il prodotto in Archivio o compilare i campi opzionali qui sopra.";
  }
  const ingText = p.ingredients_text_it || p.ingredients_text || "Elenco ingredienti non disponibile.";
  if ($("ingredients")) $("ingredients").textContent = ingText;
  if ($("result")) {
    $("result").classList.remove("hidden");
    $("result").scrollIntoView({ behavior: "smooth", block: "start" });
  }
}
function normalizeArchiveItems(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter(item => item && typeof item === "object")
    .map((item, idx) => {
      const code = String(item.code || item.raw?.code || "").trim();
      const store = String(item.store || "").trim();
      const existingId = String(item.id || "").trim();
      return {
        ...item,
        code,
        store,
        id: existingId || makeEntryId(code, store, idx)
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
  const newTitle = $("edTitle") ? $("edTitle").value.trim() : "";
  const newBrand = $("edBrand") ? $("edBrand").value.trim() : undefined;
  sanitizeManualOverrides(currentProduct, newTitle, newBrand);
  const parseOpt = id => {
    const el = $(id);
    if (!el) return undefined;
    const raw = el.value;
    if (raw === undefined || String(raw).trim() === "") return null;
    const num = Number(String(raw).replace(",", "."));
    return Number.isFinite(num) ? num : null;
  };
  const edKcal = parseOpt("edKcal");
  const edFat = parseOpt("edFat");
  const edSat = parseOpt("edSat");
  const edCarbs = parseOpt("edCarbs");
  const edSugars = parseOpt("edSugars");
  const edFiber = parseOpt("edFiber");
  const edProtein = parseOpt("edProtein");
  const edSalt = parseOpt("edSalt");
  const edAlcohol = parseOpt("edAlcohol");
  if (edKcal !== undefined) {
    currentProduct._manualEdited = true;
    currentProduct.nutriments = {
      "energy-kcal_100g": edKcal,
      fat_100g: edFat ?? null,
      "saturated-fat_100g": edSat ?? null,
      carbohydrates_100g: edCarbs ?? null,
      sugars_100g: edSugars ?? null,
      fiber_100g: edFiber ?? null,
      proteins_100g: edProtein ?? null,
      salt_100g: edSalt ?? null,
      alcohol_100g: edAlcohol ?? null
    };
  }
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
  const genre = resolveGenre(currentProduct);
  const archive = getArchive().filter(x => String(x.id) !== String(entryId));
  archive.unshift({
    id: entryId,
    code: currentProduct.code,
    name: currentProduct.product_name_it || currentProduct.product_name || "Prodotto",
    brand: currentProduct.brands || "",
    genre,
    img: getEffectiveProductImage(currentProduct),
    customImg: currentProduct._photoRemoved ? "" : (currentProduct._customImg || null),
    photoRemoved: Boolean(currentProduct._photoRemoved),
    portion,
    packWeight,
    price,
    store,
    _manualEdited: true,
    rankColor: ev.rankColor,
    rankText: ev.rankText,
    rankPoints: ev.rankPoints,
    customNutriments: buildCustomNutrientsSnapshot(currentProduct),
    raw: currentProduct
  });
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(archive));
  } catch (e) {}
  manualSaveFeedback = store ? `Salvato in archivio per ${store}!` : "Salvato in archivio!";
  renderProduct(currentProduct);
  alert(store ? `Prodotto salvato in archivio per ${store}!` : "Prodotto salvato in archivio!");
}
function updateCompareButtons() {
  const count = selectedIds.size;
  if ($("compareBtn")) {
    $("compareBtn").disabled = count < 2;
    $("compareBtn").textContent = `Confronta selezionati (${count})`;
  }
  if ($("deleteSelectedBtn")) {
    $("deleteSelectedBtn").classList.toggle("hidden", count === 0);
    $("deleteSelectedBtn").textContent = `Elimina selezionati (${count})`;
  }
  if ($("resetCompareBtn")) $("resetCompareBtn").classList.toggle("hidden", count === 0);
}
function renderArchive() {
  ensureArchiveActionButtons();
  const rawList = getArchive();
  const box = $("archiveList");
  if (!box) return;
  updateCompareButtons();
  if (!rawList.length) {
    $("compareBox")?.classList.add("hidden");
    box.innerHTML = `<p class="muted">Nessun prodotto salvato. Scansiona un codice, inserisci eventualmente prezzo e supermercato, e premi "Salva in Archivio".</p>`;
    return;
  }
  const enriched = rawList.map(item => {
    const prod = hydrateProductState(item.raw, item, item.code);
    const ev = evaluateProduct(prod, item.portion || 100);
    const candidateForGenre = {
      ...prod,
      product_name_it: item.name || prod.product_name_it || "",
      product_name: item.name || prod.product_name || "",
      brands: item.brand || prod.brands || ""
    };
    const genre = resolveGenre(candidateForGenre);
    const subRank = resolveSubGenreRank(genre, candidateForGenre);
    const displayImg = getEffectiveProductImage(prod) || (item.photoRemoved ? "" : (item.img || ""));
    return { item, prod, ev, genre, subRank, displayImg };
  });
  if (archiveSortMode === "merit") {
    enriched.sort((a, b) => b.ev.rankPoints - a.ev.rankPoints);
  } else {
    enriched.sort((a, b) => {
      const idxA = SECTION_ORDER.indexOf(a.genre);
      const idxB = SECTION_ORDER.indexOf(b.genre);
      const posA = idxA === -1 ? SECTION_ORDER.length : idxA;
      const posB = idxB === -1 ? SECTION_ORDER.length : idxB;
      if (posA !== posB) return posA - posB;
      if (a.subRank !== b.subRank) return a.subRank - b.subRank;
      return b.ev.rankPoints - a.ev.rankPoints;
    });
  }
  const renderRow = ({ item, prod, ev, genre, displayImg }) => {
    const checked = selectedIds.has(String(item.id)) ? "checked" : "";
    const priceInfo = item.price
      ? ` · ${fmtEuro(item.price)}${item.packWeight ? ` (${fmtEuro((item.price / item.packWeight) * 1000)}/l-kg)` : ""}`
      : "";
    const storeInfo = item.store ? ` · <b>${esc(item.store)}</b>` : "";
    const nutLine = `Carbo ${fmt(ev.pCarbs)} · Zuccheri ${fmt(ev.pSugars)} · Fibre ${fmt(ev.pFiber)} · Saturi ${fmt(ev.pSat)}`;
    const additivesLine = formatAdditivesInline(prod, ev, true);
    return `
      <div class="archive-item">
        <input type="checkbox" class="cmp-check" data-id="${esc(item.id)}" ${checked} aria-label="Seleziona prodotto">
        ${displayImg ? `<img src="${esc(displayImg)}" class="prod-thumb" alt="">` : `<div class="prod-thumb"></div>`}
        <div class="archive-body" data-id="${esc(item.id)}">
          <b>${esc(item.name || "Prodotto")}</b>
          <div class="muted">${esc(item.brand || "")} · ${esc(genre)}${storeInfo} · ${item.portion || 100} g/ml${priceInfo}</div>
          <div class="muted" style="margin-top:3px;font-size:0.84rem">${nutLine}</div>
          <div class="muted" style="margin-top:2px;font-size:0.84rem"><b>Additivi:</b> ${additivesLine}</div>
          <span class="badge ${ev.rankColor}" style="margin-top:5px"><span class="dot ${ev.rankColor}"></span> ${esc(ev.rankText)}</span>
        </div>
        <button type="button" class="btn secondary del-single-btn" data-id="${esc(item.id)}" style="padding:5px 8px;font-size:0.8rem;flex-shrink:0" title="Elimina prodotto">Elimina</button>
      </div>`;
  };
  if (archiveSortMode === "genre") {
    const groups = new Map();
    for (const entry of enriched) {
      if (!groups.has(entry.genre)) groups.set(entry.genre, []);
      groups.get(entry.genre).push(entry);
    }
    box.innerHTML = Array.from(groups.entries()).map(([genreName, entries]) => `
      <div style="margin-bottom:14px">
        <h4 style="margin:0 0 6px">${esc(genreName)} (${entries.length})</h4>
        ${entries.map(renderRow).join("")}
      </div>`).join("");
  } else {
    box.innerHTML = enriched.map(renderRow).join("");
  }
  box.querySelectorAll(".cmp-check").forEach(cb => {
    cb.onchange = () => {
      const id = String(cb.dataset.id);
      if (cb.checked) selectedIds.add(id);
      else selectedIds.delete(id);
      updateCompareButtons();
    };
  });
  box.querySelectorAll(".del-single-btn").forEach(btn => {
    btn.onclick = e => {
      e.stopPropagation();
      const id = String(btn.dataset.id);
      const target = enriched.find(x => String(x.item.id) === id);
      const label = target?.item?.name || "questo prodotto";
      if (confirm(`Vuoi eliminare "${label}" dall'archivio?`)) {
        deleteArchiveItemsByIds([id]);
      }
    };
  });
  box.querySelectorAll(".archive-body").forEach(el => {
    el.onclick = () => {
      const found = enriched.find(x => String(x.item.id) === String(el.dataset.id));
      if (found) openSavedArchiveEntry(found.item);
    };
  });
}
function renderComparison() {
  const archive = getArchive();
  const items = archive
    .filter(x => selectedIds.has(String(x.id)))
    .map(item => {
      const prod = hydrateProductState(item.raw, item, item.code);
      const ev = evaluateProduct(prod, item.portion || 100);
      const price = (typeof item.price === "number" && !Number.isNaN(item.price))
        ? item.price
        : (item.price ? parseFloat(String(item.price).replace(",", ".")) : null);
      const validPrice = (typeof price === "number" && !Number.isNaN(price) && price > 0) ? price : null;
      const pricePerKg = (validPrice && item.packWeight) ? (validPrice / item.packWeight) * 1000 : null;
      const additivesSummary = formatAdditivesInline(prod, ev, false);
      const reasonSummary = ev.meritSummary
        || (Array.isArray(ev.meritReasons) && ev.meritReasons.length ? ev.meritReasons.join(" · ") : "Valutazione standard");
      return { item, ev, validPrice, pricePerKg, additivesSummary, reasonSummary };
    })
    .sort((a, b) => b.ev.rankPoints - a.ev.rankPoints);
  if (items.length < 2) return;
  const box = $("compareBox");
  if (!box) return;
  box.classList.remove("hidden");
  const minPriceByRank = {};
  items.forEach(({ ev, validPrice }) => {
    if (validPrice !== null) {
      const k = ev.rankPoints;
      if (minPriceByRank[k] === undefined || validPrice < minPriceByRank[k]) {
        minPriceByRank[k] = validPrice;
      }
    }
  });
  const priceCells = items.map(({ ev, validPrice, pricePerKg }) => {
    if (validPrice === null) return `<td>—</td>`;
    const isCheapestAtTie = minPriceByRank[ev.rankPoints] !== undefined && validPrice === minPriceByRank[ev.rankPoints];
    const perKgText = pricePerKg ? `<br><small class="muted">${pricePerKg.toFixed(2)} €/kg</small>` : "";
    const styleAttr = isCheapestAtTie ? ` style="background:#ecfdf5;font-weight:600"` : "";
    return `<td${styleAttr}>${validPrice.toFixed(2)} €${perKgText}</td>`;
  }).join("");
  box.innerHTML = `
    <h3 style="margin-top:0">Confronto diretto (${items.length} prodotti)</h3>
    <div class="compare-wrap">
      <table class="compare-table">
        <thead>
          <tr>
            <th>Parametro</th>
            ${items.map(({ item }) => `<th>${esc(item.name)}<br><small class="muted">${esc(item.brand)}${item.store ? ` · ${esc(item.store)}` : ""}</small></th>`).join("")}
          </tr>
        </thead>
        <tbody>
          <tr><td><b>Punteggio merito</b></td>${items.map(({ ev }) => `<td><span class="badge ${ev.rankColor}">${ev.rankPoints}/100</span></td>`).join("")}</tr>
          <tr><td><b>Prezzo</b></td>${priceCells}</tr>
          <tr><td><b>Motivo punteggio</b></td>${items.map(({ reasonSummary }) => `<td><small>${esc(reasonSummary)}</small></td>`).join("")}</tr>
          <tr><td><b>Carboidrati / porzione</b></td>${items.map(({ ev }) => `<td>${fmt(ev.pCarbs)}</td>`).join("")}</tr>
          <tr><td><b>Zuccheri / porzione</b></td>${items.map(({ ev }) => `<td>${fmt(ev.pSugars)}</td>`).join("")}</tr>
          <tr><td><b>Fibre / porzione</b></td>${items.map(({ ev }) => `<td>${fmt(ev.pFiber)}</td>`).join("")}</tr>
          <tr><td><b>Grassi saturi / porzione</b></td>${items.map(({ ev }) => `<td>${fmt(ev.pSat)}</td>`).join("")}</tr>
          <tr><td><b>Additivi</b></td>${items.map(({ additivesSummary }) => `<td>${additivesSummary}</td>`).join("")}</tr>
        </tbody>
      </table>
    </div>`;
}
function renderRanking() {
  const list = [...getArchive()]
    .map(item => {
      const prod = hydrateProductState(item.raw, item, item.code);
      const displayImg = getEffectiveProductImage(prod) || (item.photoRemoved ? "" : (item.img || ""));
      return { item, prod, ev: evaluateProduct(prod, item.portion || 100), displayImg };
    })
    .sort((a, b) => b.ev.rankPoints - a.ev.rankPoints);
  const box = $("rankList");
  if (!box) return;
  if (!list.length) {
    box.innerHTML = `<p class="muted">Salva almeno un prodotto in Archivio per vedere la classifica.</p>`;
    return;
  }
  box.innerHTML = list.map(({ item, ev, displayImg }, idx) => `
    <div class="archive-item">
      <b style="font-size:1.1rem;width:28px">#${idx + 1}</b>
      ${displayImg ? `<img src="${esc(displayImg)}" class="prod-thumb" alt="">` : `<div class="prod-thumb"></div>`}
      <div class="archive-body" data-id="${esc(item.id)}">
        <b>${esc(item.name)}</b>
        <div class="muted">${esc(item.brand)}${item.store ? ` · ${esc(item.store)}` : ""}${item.price ? ` · ${fmtEuro(item.price)}` : ""}</div>
        <span class="badge ${ev.rankColor}" style="margin-top:4px"><span class="dot ${ev.rankColor}"></span> ${esc(ev.rankText)}</span>
      </div>
    </div>`).join("");
  box.querySelectorAll(".archive-body").forEach(el => {
    el.onclick = () => {
      const found = getArchive().find(x => String(x.id) === String(el.dataset.id));
      if (found) openSavedArchiveEntry(found);
    };
  });
}
async function loadAlternatives() {
  const box = $("altList");
  if (!box) return;
  if (!currentProduct) {
    box.innerHTML = `<p class="muted">Nessun prodotto attivo. Scansiona o apri prima un prodotto dall'Archivio.</p>`;
    return;
  }
  const catKey = typeof detectProductCategoryKey === "function"
    ? detectProductCategoryKey(currentProduct)
    : "general";
  const curatedAlts = (typeof ITALIAN_SUPERMARKET_ALTERNATIVES !== "undefined"
    ? (ITALIAN_SUPERMARKET_ALTERNATIVES[catKey] || ITALIAN_SUPERMARKET_ALTERNATIVES.general)
    : []);
  box.innerHTML = curatedAlts.map((alt, idx) => `
    <div class="archive-item" style="flex-direction:column;align-items:flex-start">
      <b>${idx + 1}. ${esc(alt.name)}</b>
      <div class="muted">${esc(alt.benefit)}</div>
    </div>`).join("");
}
