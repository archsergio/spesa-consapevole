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
  { id: "p_pesce_azzurro", area: "1. Dispensa a lunga conservazione", name: "Pesce azzurro e ittici: sgombro, tonno al naturale, sardine, alici, merluzzo, nasello, salmone, gamberi", note: "Basi proteiche per ricette rapide di pranzo o cena, con Omega-3 utili per il fegato." },
  { id: "p_legumi_vetro", area: "1. Dispensa a lunga conservazione", name: "Legumi già cotti o secchi: ceci, lenticchie, fagioli cannellini, borlotti, piselli", note: "Aggiungono fibre e proteine per moderare il picco glicemico nei piatti unici." },
  { id: "p_semi_frutta_secca", area: "1. Dispensa a lunga conservazione", name: "Semi oleosi e frutta secca al naturale (non salata): noci, mandorle, nocciole, semi di chia, lino o zucca", note: "Ideali su yogurt, avena o insalate per aumentare sazietà e grassi insaturi." },
  { id: "p_cereali_integrali", area: "1. Dispensa a lunga conservazione", name: "Pasta (inclusa integrale o di legumi), riso Basmati/Venere, pane di segale, farina integrale/avena, fiocchi d'avena", note: "Porzioni misurate e preferenza per integrali e legumi." },
  { id: "p_conserve_dispensa", area: "1. Dispensa a lunga conservazione", name: "Conserve e condimenti: passata e polpa di pomodoro, concentrato, sughi/pesto, olive, carciofi, melanzane, olio EVO, aceto, limone, cacao amaro, cannella, curcuma, erbe aromatiche", note: "Ingredienti base di dispensa per insaporire e preparare le ricette." },
  { id: "f_verdure_barriera", area: "2. Frigorifero (spesa fresca)", name: "Verdure fresche: finocchi, radicchio, rucola, lattuga, zucchine, broccoli, cavolfiori, carote, pomodorini, spinaci", note: "Le fibre delle verdure aiutano a contenere la risposta glicemica." },
  { id: "f_latticini_uova", area: "2. Frigorifero (spesa fresca)", name: "Latticini e uova: latte, bevanda vegetale senza zuccheri, yogurt bianco/greco senza zuccheri, kefir, ricotta, fiocchi di latte, stracchino/mozzarella, uova", note: "Basi proteiche per colazioni, spuntini o secondi piatti." }
];

const METABOLIC_RECIPES = [
  // COLAZIONE (15 ricette)
  { id: "c_01", title: "Yogurt bianco naturale o greco con caffè/cacao amaro e noci", meal: "colazione", minutes: 5, ingredients: "150 g di yogurt bianco naturale o greco senza zuccheri aggiunti, 1 cucchiaino di cacao amaro o caffè, 2 gherigli di noce, cannella.", steps: "Mescola lo yogurt con cacao o caffè e cannella, poi aggiungi le noci tritate.", metabolicNote: "Senza zuccheri aggiunti, con proteine e grassi insaturi." },
  { id: "c_02", title: "Porridge d'avena con latte o bevanda vegetale senza zuccheri e mandorle", meal: "colazione", minutes: 8, ingredients: "40 g di fiocchi d'avena, 150 ml di latte o bevanda vegetale senza zuccheri, 6 mandorle, cannella.", steps: "Cuoci i fiocchi d'avena con il liquido per qualche minuto e completa con mandorle e cannella.", metabolicNote: "Beta-glucani e fibre utili per modulare la risposta glicemica." },
  { id: "c_03", title: "Uova strapazzate con pomodorini e una fetta di pane di segale", meal: "colazione", minutes: 7, ingredients: "2 uova, 80 g di pomodorini, 1 fetta di pane di segale, 1 cucchiaino di olio EVO, erbe aromatiche.", steps: "Rosola i pomodorini con poco olio EVO, unisci le uova sbattute e accompagna con il pane.", metabolicNote: "Colazione salata proteica a basso carico glicemico." },
  { id: "c_04", title: "Kefir bianco naturale con semi di chia e mirtilli", meal: "colazione", minutes: 5, ingredients: "170 ml di kefir bianco senza zuccheri, 1 cucchiaino di semi di chia, 50 g di mirtilli.", steps: "Versa il kefir in una ciotola, unisci i semi di chia e completa con i mirtilli.", metabolicNote: "Fermenti, proteine e frutti di bosco con porzione controllata." },
  { id: "c_05", title: "Ricotta vaccina fresca con cacao amaro e nocciole tritate", meal: "colazione", minutes: 5, ingredients: "100 g di ricotta vaccina fresca, 1 cucchiaino di cacao amaro, 5 nocciole tostate.", steps: "Lavora la ricotta a crema con il cacao amaro e aggiungi le nocciole tritate.", metabolicNote: "Buona quota proteica con zuccheri molto contenuti." },
  { id: "c_06", title: "Pane integrale con fiocchi d'avena tostato e fiocchi di latte", meal: "colazione", minutes: 6, ingredients: "1 fetta di pane integrale con fiocchi d'avena, 90 g di fiocchi di latte magri, pepe o erba cipollina.", steps: "Tosta leggermente la fetta di pane e spalma sopra i fiocchi di latte.", metabolicNote: "Fibra integrale e proteine per una sazietà prolungata." },
  { id: "c_07", title: "Frittatina leggera agli spinaci con una fetta di pane ai cereali e semi", meal: "colazione", minutes: 8, ingredients: "2 uova, 80 g di spinaci, 1 fetta di pane ai cereali con semi, 1 cucchiaino di olio EVO.", steps: "Appassisci gli spinaci in padella con poco olio, unisci le uova e servi con il pane.", metabolicNote: "Abbinamento di fibre vegetali, semi e proteine." },
  { id: "c_08", title: "Skyr bianco naturale con lamponi e semi di lino macinati", meal: "colazione", minutes: 5, ingredients: "150 g di skyr bianco senza zuccheri, 60 g di lamponi, 1 cucchiaino di semi di lino.", steps: "Unisci skyr, lamponi e semi di lino in una coppetta.", metabolicNote: "Elevato apporto proteico e zuccheri bassi." },
  { id: "c_09", title: "Bevanda di soia senza zuccheri con fiocchi d'avena e cannella", meal: "colazione", minutes: 6, ingredients: "180 ml di bevanda di soia senza zuccheri aggiunti, 35 g di fiocchi d'avena, cannella, 1 noce.", steps: "Scalda la bevanda di soia con i fiocchi d'avena e la cannella, poi aggiungi la noce.", metabolicNote: "Senza zuccheri aggiunti e con fibre solubili." },
  { id: "c_10", title: "Pane di segale con avocado schiacciato, limone e uovo alla coque", meal: "colazione", minutes: 8, ingredients: "1 fetta di pane di segale, 40 g di avocado, succo di limone, 1 uovo.", steps: "Prepara l'uovo alla coque, spalma l'avocado condito con limone sul pane e accompagna.", metabolicNote: "Grassi insaturi e fibra per rallentare il picco glicemico." },
  { id: "c_11", title: "Yogurt greco 2% con more e mandorle a lamelle", meal: "colazione", minutes: 5, ingredients: "150 g di yogurt greco 2%, 50 g di more, 1 cucchiaio di mandorle a lamelle.", steps: "Distribuisci more e mandorle sopra lo yogurt greco.", metabolicNote: "Equilibrio tra proteine, fibre e grassi buoni." },
  { id: "c_12", title: "Pancake veloce d'avena e albume/uovo con cannella", meal: "colazione", minutes: 10, ingredients: "35 g di fiocchi d'avena, 1 uovo, 1 cucchiaio di yogurt bianco, cannella, 1 cucchiaino di olio EVO.", steps: "Frulla avena, uovo e cannella, cuoci in padella antiaderente con poco olio e servi con yogurt.", metabolicNote: "Senza zuccheri aggiunti con porzione controllata di carboidrati." },
  { id: "c_13", title: "Fetta di pane integrale con stracchino magro e pomodori secchi dissalati", meal: "colazione", minutes: 6, ingredients: "1 fetta di pane integrale, 50 g di stracchino, 2 pomodori secchi ben sciacquati, origano.", steps: "Spalma lo stracchino sul pane, unisci i pomodori secchi a pezzetti e l'origano.", metabolicNote: "Porzione misurata con sapidità controllata." },
  { id: "c_14", title: "Ciotola di latte parzialmente scremato con crusca d'avena e noci", meal: "colazione", minutes: 5, ingredients: "180 ml di latte parzialmente scremato, 25 g di crusca d'avena, 2 noci.", steps: "Mescola la crusca d'avena nel latte tiepido e aggiungi le noci.", metabolicNote: "Ricca di fibre solubili per il controllo glicemico." },
  { id: "c_15", title: "Yogurt bianco naturale con fragole fresche e semi di girasole", meal: "colazione", minutes: 5, ingredients: "150 g di yogurt bianco naturale, 70 g di fragole a fettine, 1 cucchiaino di semi di girasole.", steps: "Unisci fragole e semi di girasole allo yogurt naturale.", metabolicNote: "Fresca, con zuccheri naturali moderati e fibre." },

  // PRANZO (15 ricette)
  { id: "p_01", title: "Insalata con legumi, tonno al naturale o sgombro e verdure fresche", meal: "pranzo", minutes: 10, ingredients: "100 g di ceci o fagioli sciacquati, 1 scatoletta di tonno al naturale o sgombro, verdure miste, 1 cucchiaio di olio EVO, limone o aceto.", steps: "Riunisci legumi, pesce e verdure in una ciotola e condisci a crudo.", metabolicNote: "Fibre e proteine aiutano a contenere il picco glicemico." },
  { id: "p_02", title: "Riso Basmati o Venere con ceci e zucchine trifolate", meal: "pranzo", minutes: 15, ingredients: "65 g di riso Basmati o Venere, 90 g di ceci, 150 g di zucchine, 1 cucchiaio di olio EVO, curcuma o pepe.", steps: "Cuoci il riso e nel frattempo rosola le zucchine con i ceci; unisci tutto con olio EVO a crudo.", metabolicNote: "Abbinamento cereale + legumi + verdure ricco di fibre." },
  { id: "p_03", title: "Frittata con broccoli e curcuma e una fetta di pane di segale", meal: "pranzo", minutes: 14, ingredients: "2 uova, 160 g di cimette di broccoli, un pizzico di curcuma, 1 fetta di pane di segale, 1 cucchiaio di olio EVO.", steps: "Cuoci i broccoli con poco olio e curcuma, versa le uova sbattute e servi con il pane di segale.", metabolicNote: "Verdure crucifere e proteine per una sazietà duratura." },
  { id: "p_04", title: "Pasta integrale con passata di pomodoro, olive e capperi", meal: "pranzo", minutes: 14, ingredients: "70 g di pasta integrale, 150 g di passata di pomodoro, 8 olive, 1 cucchiaino di capperi, 1 cucchiaio di olio EVO, basilico.", steps: "Cuoci la pasta al dente e condiscila con il sugo di pomodoro, olive e capperi.", metabolicNote: "Pasta integrale con condimento vegetale saporito e porzione misurata." },
  { id: "p_05", title: "Pasta di legumi (lenticchie rosse o ceci) con zucchine e menta", meal: "pranzo", minutes: 12, ingredients: "70 g di pasta di legumi, 150 g di zucchine a rondelle, menta fresca, 1 cucchiaio di olio EVO.", steps: "Salta le zucchine in padella, unisci la pasta di legumi scolata e completa con menta e olio EVO.", metabolicNote: "Maggiore quota proteica e di fibre rispetto alla pasta raffinata." },
  { id: "p_06", title: "Insalata di farro perlato con pomodorini, cetrioli, feta o ricotta salata", meal: "pranzo", minutes: 16, ingredients: "65 g di farro perlato, 100 g di pomodorini, 80 g di cetrioli, 40 g di formaggio, 1 cucchiaio di olio EVO, origano.", steps: "Lessa il farro e lascialo intiepidire, poi unisci pomodorini, cetrioli, formaggio a cubetti e olio EVO.", metabolicNote: "Cereale in chicchi con verdure croccanti e porzione moderata." },
  { id: "p_07", title: "Petto di pollo o tacchino alla piastra con insalata di finocchi e arance/limone", meal: "pranzo", minutes: 14, ingredients: "150 g di fesa di tacchino o pollo, 180 g di finocchi affettati sottili, 1 cucchiaio di olio EVO, succo di limone.", steps: "Cuoci la carne alla piastra, condisci i finocchi con olio EVO e limone e servi insieme.", metabolicNote: "Secondo piatto magro abbinato a fibre." },
  { id: "p_08", title: "Couscous o bulgur integrale con melanzane, ceci e prezzemolo", meal: "pranzo", minutes: 13, ingredients: "65 g di bulgur o couscous integrale, 120 g di melanzane a cubetti, 80 g di ceci, 1 cucchiaio di olio EVO, prezzemolo.", steps: "Idrata il cereale, rosola melanzane e ceci e amalgama tutto con olio EVO e prezzemolo.", metabolicNote: "Buon apporto di fibre e carico glicemico moderato." },
  { id: "p_09", title: "Sgombro al naturale con insalata mista, rucola e fagioli cannellini", meal: "pranzo", minutes: 10, ingredients: "120 g di sgombro, 80 g di fagioli cannellini, rucola e lattuga, 1 cucchiaio di olio EVO, aceto di mele.", steps: "Mescola verdure, cannellini e sgombro e condisci con olio EVO e aceto.", metabolicNote: "Omega-3 e fibre utili per fegato e glicemia." },
  { id: "p_10", title: "Riso Venere con gamberi o calamari e cavolfiore", meal: "pranzo", minutes: 16, ingredients: "65 g di riso Venere, 140 g di gamberi o calamari, 140 g di cavolfiore, 1 cucchiaio di olio EVO, aglio e prezzemolo.", steps: "Cuoci il riso Venere e il cavolfiore, salta velocemente i gamberi o calamari e unisci tutto.", metabolicNote: "Riso integrale nero con proteine magre e verdure." },
  { id: "p_11", title: "Bresaola o prosciutto crudo sgrassato con rucola, scaglie di grana e pane di segale", meal: "pranzo", minutes: 7, ingredients: "70 g di bresaola, 100 g di rucola, 20 g di grana a scaglie, 1 fetta di pane di segale, 1 cucchiaino di olio EVO, limone.", steps: "Disponi rucola, bresaola e grana sul piatto e accompagna con la fetta di pane di segale.", metabolicNote: "Pasto veloce con porzione calibrata di pane." },
  { id: "p_12", title: "Hummus di ceci fatto in casa con bastoncini di carote, sedano e pane integrale", meal: "pranzo", minutes: 10, ingredients: "130 g di ceci cotti, 1 cucchiaino di tahina o olio EVO, limone, 120 g di carote e sedano, 1 fetta di pane integrale.", steps: "Frulla i ceci con olio EVO, limone e spezie e servi con verdure crude e pane integrale.", metabolicNote: "Fibre e proteine vegetali con ottimo effetto saziante." },
  { id: "p_13", title: "Polpette di merluzzo o tonno al forno con zucchine e insalata verde", meal: "pranzo", minutes: 18, ingredients: "160 g di merluzzo o tonno scolato, 1 uovo, 1 cucchiaio di pangrattato integrale, 150 g di zucchine, 1 cucchiaio di olio EVO.", steps: "Forma le polpette, cuocile in forno o padella con poco olio e servi con zucchine e insalata.", metabolicNote: "Piatto proteico leggero con pangrattato integrale solo per legare." },
  { id: "p_14", title: "Orzo perlato con funghi trifolati e stracchino o ricotta", meal: "pranzo", minutes: 16, ingredients: "65 g di orzo perlato, 150 g di funghi affettati, 50 g di ricotta o stracchino, 1 cucchiaio di olio EVO, timo.", steps: "Lessa l'orzo, trifola i funghi e manteca con poco formaggio e olio EVO.", metabolicNote: "Fibre dell'orzo e funghi a basso impatto glicemico." },
  { id: "p_15", title: "Tofu o tempeh saltato con peperoni/zucchine e riso Basmati", meal: "pranzo", minutes: 15, ingredients: "120 g di tofu o tempeh a cubetti, 150 g di zucchine, 60 g di riso Basmati, 1 cucchiaio di olio EVO, salsa di soia ridotta in sale.", steps: "Rosola tofu o tempeh con le verdure e servi con il riso Basmati.", metabolicNote: "Alternativa proteica vegetale con porzione controllata di cereali." },

  // CENA (15 ricette)
  { id: "s_01", title: "Filetti di pesce (merluzzo, nasello o salmone) con verdure e olio EVO", meal: "cena", minutes: 12, ingredients: "160 g di merluzzo, nasello o salmone, 200 g di broccoli o zucchine, 1 cucchiaio di olio EVO, limone o aceto.", steps: "Cuoci pesce e verdure in padella o al forno e completa con olio EVO a crudo.", metabolicNote: "Cena leggera con proteine e verdure." },
  { id: "s_02", title: "Sgombro con finocchi crudi o cotti e olive", meal: "cena", minutes: 10, ingredients: "120 g di sgombro, 180 g di finocchi, 5 olive, 1 cucchiaio di olio EVO, limone.", steps: "Prepara i finocchi a fette sottili o cotti, unisci lo sgombro e le olive e condisci.", metabolicNote: "Ottimo profilo lipidico e digestione leggera la sera." },
  { id: "s_03", title: "Zuppa di lenticchie e verdure con filo d'olio EVO a crudo", meal: "cena", minutes: 18, ingredients: "90 g di lenticchie, 100 g di carote, 100 g di spinaci o zucchine, 1 cucchiaio di olio EVO, rosmarino o alloro.", steps: "Cuoci lenticchie e verdure con aromi e completa a fine cottura con olio EVO a crudo.", metabolicNote: "Fibre e proteine vegetali ideali per il pasto serale." },
  { id: "s_04", title: "Frittata al forno con zucchine, cipollotto e maggiorana", meal: "cena", minutes: 15, ingredients: "2 uova, 160 g di zucchine, cipollotto, maggiorana, 1 cucchiaio di olio EVO.", steps: "Rosola le zucchine con poco olio, unisci le uova sbattute e cuoci fino a doratura.", metabolicNote: "Pasto serale povero di carboidrati e saziante." },
  { id: "s_05", title: "Seppie o calamari in umido con pomodorini e piselli", meal: "cena", minutes: 18, ingredients: "160 g di seppie o calamari, 100 g di pomodorini, 60 g di piselli, 1 cucchiaio di olio EVO, prezzemolo.", steps: "Cuoci dolcemente seppie o calamari con pomodorini, piselli e poco olio EVO e profuma con prezzemolo.", metabolicNote: "Proteine magre del mare e quota moderata di legumi." },
  { id: "s_06", title: "Vellutata di zucca o cavolfiore con semi di zucca e curcuma", meal: "cena", minutes: 16, ingredients: "220 g di zucca o cavolfiore, 1 cucchiaio di semi di zucca, curcuma, 1 cucchiaio di olio EVO.", steps: "Cuoci la zucca o il cavolfiore con acqua o brodo leggero, frulla e completa con olio EVO e semi di zucca.", metabolicNote: "Calda e avvolgente, con fibre e grassi insaturi." },
  { id: "s_07", title: "Merluzzo o nasello al cartoccio con pomodorini, olive e limone", meal: "cena", minutes: 16, ingredients: "160 g di merluzzo o nasello, 80 g di pomodorini, 5 olive, limone, 1 cucchiaio di olio EVO.", steps: "Disponi pesce, pomodorini, olive e limone, aggiungi olio EVO e cuoci in forno o padella coperta.", metabolicNote: "Preparazione delicata con pochi grassi saturi." },
  { id: "s_08", title: "Insalata tiepida di fagioli borlotti o cannellini con radicchio e olio EVO", meal: "cena", minutes: 10, ingredients: "110 g di fagioli borlotti o cannellini, 150 g di radicchio, 1 cucchiaio di olio EVO, aceto balsamico o limone.", steps: "Unisci i legumi al radicchio tagliato a strisce e condisci a crudo.", metabolicNote: "Fibre e proteine vegetali senza picchi glicemici." },
  { id: "s_09", title: "Tacchino o pollo alle erbe aromatiche con broccoli al vapore", meal: "cena", minutes: 14, ingredients: "150 g di petto di pollo o tacchino, 180 g di broccoli, rosmarino e salvia, 1 cucchiaio di olio EVO.", steps: "Cuoci la carne con le erbe e servila con i broccoli al vapore conditi con olio EVO.", metabolicNote: "Secondo piatto magro e ricco di fibre." },
  { id: "s_10", title: "Minestrone di verdure e legumi senza patate con filo d'olio EVO", meal: "cena", minutes: 18, ingredients: "200 g di verdure miste (zucchine, bietole, sedano, carote), 70 g di fagioli o ceci, 1 cucchiaio di olio EVO.", steps: "Cuoci verdure e legumi in brodo leggero e completa con olio EVO a crudo.", metabolicNote: "Senza patate per contenere i carboidrati serali." },
  { id: "s_11", title: "Sardine o alici fresche scottate con insalata di indivia belga", meal: "cena", minutes: 12, ingredients: "150 g di sardine o alici pulite, 150 g di indivia belga, limone, 1 cucchiaio di olio EVO.", steps: "Cuoci rapidamente il pesce in padella e servilo con l'indivia condita con olio EVO e limone.", metabolicNote: "Pesce azzurro ricco di Omega-3 e verdure croccanti." },
  { id: "s_12", title: "Ricotta infornata o fresca con spinaci saltati e noce moscata", meal: "cena", minutes: 10, ingredients: "120 g di ricotta, 180 g di spinaci, noce moscata, 1 cucchiaio di olio EVO.", steps: "Salta gli spinaci con poco olio EVO, unisci la ricotta e profuma con noce moscata.", metabolicNote: "Cena proteica e leggera con buona digeribilità." },
  { id: "s_13", title: "Polpo o seppie all'insalata con sedano, olive e limone", meal: "cena", minutes: 15, ingredients: "150 g di polpo o seppie cotte, 80 g di sedano, 6 olive, 1 cucchiaio di olio EVO, limone, prezzemolo.", steps: "Taglia il pesce a pezzetti, unisci sedano e olive e condisci con olio EVO e limone.", metabolicNote: "Proteine magre e verdure fresche a basso carico glicemico." },
  { id: "s_14", title: "Melanzane a barchetta o grigliate con pomodorini e mozzarella light/ricotta", meal: "cena", minutes: 16, ingredients: "180 g di melanzane, 80 g di pomodorini, 60 g di ricotta o mozzarella, basilico, 1 cucchiaio di olio EVO.", steps: "Griglia le melanzane e condiscile con pomodorini, formaggio fresco e olio EVO.", metabolicNote: "Piatto mediterraneo saziante e ben bilanciato." },
  { id: "s_15", title: "Tofu grigliato con cavolo cappuccio o verza stufata e semi di sesamo", meal: "cena", minutes: 14, ingredients: "130 g di tofu, 180 g di verza o cavolo cappuccio, 1 cucchiaino di semi di sesamo, 1 cucchiaio di olio EVO.", steps: "Stufa la verza con poco liquido e olio EVO, griglia il tofu e completa con i semi di sesamo.", metabolicNote: "Proteine vegetali e fibre delle crucifere." }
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

function resolveSubtype(p) {
  return typeof detectProductSubtype === "function" ? detectProductSubtype(p) : "generic";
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
    sec.className = "hidden";
    sec.innerHTML = `
      <div class="card">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px">
          <div>
            <h2 style="margin:0">Dispensa Base</h2>
            <div id="pantrySummary" class="muted" style="margin-top:2px"></div>
          </div>
          <button type="button" id="resetPantryBtn" class="secondary" style="padding:6px 10px;font-size:0.85rem">Azzera spunte</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">
          <button type="button" class="secondary pantry-filter active" data-pfilter="all" style="padding:6px 10px;font-size:0.85rem">Tutti</button>
          <button type="button" class="secondary pantry-filter" data-pfilter="missing" style="padding:6px 10px;font-size:0.85rem">Da comprare</button>
          <button type="button" class="secondary pantry-filter" data-pfilter="stocked" style="padding:6px 10px;font-size:0.85rem">In casa</button>
        </div>
        <div id="pantryList"></div>
      </div>`;
    container.appendChild(sec);
  }
  if (container && !$("viewRecipes")) {
    const sec = document.createElement("section");
    sec.id = "viewRecipes";
    sec.className = "hidden";
    sec.innerHTML = `
      <div class="card">
        <div style="margin-bottom:10px">
          <h2 style="margin:0">Ricette · Diabete Tipo 2 &amp; Fegato Grasso</h2>
          <div class="muted" style="margin-top:3px;line-height:1.4">
            Scegli Colazione, Pranzo o Cena per idee rapide con ingredienti da supermercato.
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">
          <button type="button" class="secondary recipe-meal-filter active" data-rmeal="colazione" style="padding:6px 10px;font-size:0.85rem">Colazione</button>
          <button type="button" class="secondary recipe-meal-filter" data-rmeal="pranzo" style="padding:6px 10px;font-size:0.85rem">Pranzo</button>
          <button type="button" class="secondary recipe-meal-filter" data-rmeal="cena" style="padding:6px 10px;font-size:0.85rem">Cena</button>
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
      renderPantry();
    };
  });
  document.querySelectorAll(".recipe-meal-filter").forEach(btn => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = "1";
    btn.onclick = () => {
      recipeMealFilter = btn.dataset.rmeal || "colazione";
      renderRecipes();
    };
  });
}

function renderRecipes() {
  ensureExtraTabsAndViews();
  const listEl = $("recipesList");
  if (!listEl) return;
  const items = METABOLIC_RECIPES.filter(r => r.meal === recipeMealFilter);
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
  try { localStorage.setItem(PANTRY_KEY, JSON.stringify(Array.from(setObj))); } catch (e) {}
}

function renderPantry() {
  ensureExtraTabsAndViews();
  const listEl = $("pantryList");
  const summaryEl = $("pantrySummary");
  if (!listEl) return;
  const checkedSet = getPantryChecked();
  const totalCount = PANTRY_ESSENTIALS.length;
  const stockedCount = PANTRY_ESSENTIALS.filter(item => checkedSet.has(item.id)).length;
  if (summaryEl) {
    summaryEl.textContent = `In casa: ${stockedCount}/${totalCount} · Da comprare: ${totalCount - stockedCount}`;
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
  return v === null || !Number.isFinite(v) ? "n.d." : `${v.toLocaleString("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
}
function per(v, p) { return v === null ? null : v * p / 100; }
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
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

function getEffectiveProductImage(p) {
  if (!p) return "";
  if (p._photoRemoved) return "";
  if (p._customImg) return p._customImg;
  return p.image_front_url || p.image_url || p.image_front_small_url || "";
}

function openImageModal(src, altText) {
  if (!src) return;
  const overlay = document.createElement("div");
  overlay.className = "img-modal";
  overlay.innerHTML = `<img src="${esc(src)}" alt="${esc(altText || "Foto prodotto")}">`;
  overlay.onclick = () => overlay.remove();
  document.body.appendChild(overlay);
}

function safeClassifyAdditive(tag) {
  if (typeof classifyAdditive === "function") return classifyAdditive(tag);
  const clean = String(tag || "").replace(/^en:/i, "").trim().toUpperCase();
  return { code: clean || "ADD", name: "Additivo", risk: "limited", label: "Da valutare" };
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
    if (!foundMap.has(cleanCode)) foundMap.set(cleanCode, safeClassifyAdditive(cleanCode));
  }
  const nameRules = [
    { rx: /\bnitrito di sodio\b/i, code: "E250" },
    { rx: /\bnitrato di sodio\b/i, code: "E251" },
    { rx: /\bnitrato di potassio\b/i, code: "E252" },
    { rx: /\bbenzoato di sodio\b/i, code: "E211" },
    { rx: /\bpropionato di calcio\b/i, code: "E282" },
    { rx: /\bcaramello all['’]ammonio\b/i, code: "E150C" },
    { rx: /\bcaramello solfito[- ]ammoniacale\b/i, code: "E150D" },
    { rx: /\bdifosfat[oi]\b/i, code: "E450" },
    { rx: /\btrifosfat[oi]\b/i, code: "E451" },
    { rx: /\bpolifosfat[oi]\b/i, code: "E452" },
    { rx: /\bfosfat[oi] di sodio\b/i, code: "E339" },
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
    { rx: /\bstearoil[- ]?2[- ]?lattilato\b/i, code: "E481" },
    { rx: /\bglutammato monosodico\b/i, code: "E621" },
    { rx: /\bacesulfame\b/i, code: "E950" },
    { rx: /\baspartame\b/i, code: "E951" },
    { rx: /\bsaccarina\b/i, code: "E954" },
    { rx: /\bsucralosio\b/i, code: "E955" },
    { rx: /\bglicosidi steviolici|stevia\b/i, code: "E960" }
  ];
  for (const rule of nameRules) {
    if (rule.rx.test(ingRaw) && !foundMap.has(rule.code)) foundMap.set(rule.code, safeClassifyAdditive(rule.code));
  }
  return Array.from(foundMap.values());
}

function formatAdditivesInline(p, ev, compact = false) {
  const list = Array.isArray(ev?.additives) ? ev.additives : extractProductAdditives(p);
  const ingRaw = `${p?.ingredients_text_it || ""} ${p?.ingredients_text || ""}`.trim();
  if (!list.length) {
    return ingRaw
      ? "Nessun additivo rilevato"
      : (compact ? "ingr. n.d. (da verificare in etichetta)" : 'ingr. n.d. <small class="muted">(inserisci gli ingredienti in scheda)</small>');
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
  const subtypeLabel = resolveSubtype(p);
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
      ? { color: "green", label: "Verde · basso carico glicemico", reason: "Alimento semplice verificato senza zuccheri rilevanti." }
      : { color: "orange", label: "Da verificare in etichetta", reason: "Valori non presenti: controlla la confezione o compilali manualmente." };
  } else {
    let dScore = 0;
    if (pCarbs !== null) {
      if (pCarbs > 18) dScore += 2;
      else if (pCarbs > 8) dScore += 1;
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

  const hayName = `${p.product_name_it || ""} ${p.product_name || ""} ${ingText}`.toLowerCase();
  const isNutsOrSeeds = /\b(noci|noce|mandorle|nocciole|pistacchi|anacardi|semi di lino|semi di girasole|semi di zucca|frutta secca)\b/.test(hayName);
  const satIsLowForNuts = isNutsOrSeeds && (pSat === null || pSat <= 3.5) && (pAdded === null || pAdded <= 5);

  let liver;
  if (hasKnownAlcohol) {
    liver = { color: "red", label: "Rosso · contiene alcol", reason: `Alcol ${fmt(alcohol, "% vol")}: sfavorevole per il fegato grasso.` };
  } else if (!satIsLowForNuts && ((pAdded !== null && pAdded > 10) || (pSat !== null && pSat > 5) || (pSugars !== null && pSugars > 12) || (highRiskAdd > 0 && nova === 4))) {
    liver = { color: "red", label: "Rosso · da limitare", reason: "Elevato apporto di zuccheri, grassi saturi o additivi critici nella porzione." };
  } else if (!satIsLowForNuts && ((pAdded !== null && pAdded > 5) || (pSat !== null && pSat > 2.2) || (pSugars !== null && pSugars > 7) || highRiskAdd > 0)) {
    liver = { color: "orange", label: "Giallo · attenzione", reason: "Zuccheri, grassi saturi o additivi da valutare: meglio non sommarli ad altri extra." };
  } else if (pCarbs === null && pSugars === null && pSat === null) {
    liver = { color: "orange", label: "Valori non disponibili", reason: "Nessun dato nutrizionale indicato sulla confezione." };
  } else {
    liver = { color: "green", label: "Verde · favorevole", reason: "Nessuna criticità rilevante su zuccheri, grassi saturi o alcol." };
  }

  const baseEv = {
    kcal, fat, sat, carbs, sugars, fiber, protein, salt, alcohol,
    pKcal, pFat, pSat, pCarbs, pSugars, pFiber, pProtein, pSalt,
    hasKnownAlcohol, simpleFood, diabetes, liver, additives, subtypeLabel
  };
  const redFlags = typeof analyzeIngredientRedFlags === "function" ? analyzeIngredientRedFlags(p, baseEv) : [];

  const meritRes = typeof computeMeritScore === "function"
    ? computeMeritScore({
        product: p, ingText, carbs, sugars, fiber, sat, salt,
        pCarbs, pSugars, pFiber, pSat, pSalt,
        highRiskAdd, modRiskAdd: additives.filter(a => a.risk !== "high").length, additivesCount: additives.length,
        isSimpleFood: simpleFood, hasKnownAlcohol,
        diabetesColor: diabetes.color, liverColor: liver.color
      })
    : { score: 50, reasons: [] };

  const rankPoints = meritRes.score;
  const meritReasons = meritRes.reasons;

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
  if (pSugars !== null) factors.push({ name: "Zuccheri nella porzione", valueText: fmt(pSugars), positive: pSugars <= 4, pct: Math.min(100, Math.round((pSugars / 15) * 100)), minLabel: "0 g", midLabel: "5 g", maxLabel: "15+ g", note: "Gli zuccheri semplici influiscono direttamente su glicemia e fegato." });
  if (pCarbs !== null) factors.push({ name: "Carboidrati totali nella porzione", valueText: fmt(pCarbs), positive: pCarbs <= 12, pct: Math.min(100, Math.round((pCarbs / 30) * 100)), minLabel: "0 g", midLabel: "15 g", maxLabel: "30+ g", note: "Da valutare insieme a fibre e abbinamenti del pasto." });
  if (pFiber !== null) factors.push({ name: "Fibre nella porzione", valueText: fmt(pFiber), positive: pFiber >= 3, pct: Math.max(0, Math.min(100, Math.round(100 - (pFiber / 8) * 100))), minLabel: "8+ g", midLabel: "4 g", maxLabel: "0 g", note: "Le fibre rallentano l'assorbimento degli zuccheri." });
  if (pSat !== null) factors.push({ name: "Grassi saturi nella porzione", valueText: fmt(pSat), positive: pSat <= 1.8, pct: Math.min(100, Math.round((pSat / 6) * 100)), minLabel: "0 g", midLabel: "2 g", maxLabel: "6+ g", note: "Importanti da contenere per fegato e profilo lipidico." });

  return {
    ...baseEv,
    isDrink, rankColor, rankText, rankPoints, meritReasons,
    meritSummary: meritReasons.length ? meritReasons.join(" · ") : "Punteggio base 65/100",
    redFlags, factors
  };
}

function hydrateProductState(rawProd, savedMeta = null, code = "") {
  const isManualEdited = Boolean((savedMeta && savedMeta._manualEdited) || (rawProd && rawProd._manualEdited) || (savedMeta && savedMeta.customNutriments));
  const mergedNut = isManualEdited
    ? { ...((savedMeta && savedMeta.customNutriments) || (rawProd && rawProd.nutriments) || {}) }
    : { ...((rawProd && rawProd.nutriments) || {}), ...((savedMeta && savedMeta.customNutriments) || {}) };
  const resolvedTitle = (savedMeta && savedMeta.name) || (rawProd && (rawProd.product_name_it || rawProd.product_name)) || "";
  const resolvedBrand = (savedMeta && "brand" in savedMeta && savedMeta.brand !== undefined && savedMeta.brand !== "") ? savedMeta.brand : ((rawProd && rawProd.brands) || "");
  const preservedIngredients = (rawProd && (rawProd.ingredients_text_it || rawProd.ingredients_text || rawProd._origIngredientsText)) || (savedMeta && (savedMeta.ingredients_text_it || savedMeta.ingredients_text || savedMeta._origIngredientsText)) || "";
  const preservedAdditivesTags = (Array.isArray(rawProd?.additives_tags) && rawProd.additives_tags.length ? rawProd.additives_tags : null) || (Array.isArray(rawProd?._origAdditivesTags) && rawProd._origAdditivesTags.length ? rawProd._origAdditivesTags : null) || (Array.isArray(savedMeta?.additives_tags) && savedMeta.additives_tags.length ? savedMeta.additives_tags : null) || [];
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
    image_front_url: (rawProd && rawProd.image_front_url) || (savedMeta && savedMeta.img) || "",
    image_front_small_url: (rawProd && rawProd.image_front_small_url) || "",
    image_url: (rawProd && rawProd.image_url) || (savedMeta && savedMeta.img) || "",
    _manualDraft: Boolean(rawProd && rawProd._manualDraft),
    _manualEdited: isManualEdited,
    _customImg: (savedMeta && "customImg" in savedMeta) ? savedMeta.customImg : (rawProd && rawProd._customImg) || null,
    _customMicronutrients: (savedMeta && savedMeta.customMicronutrients) || (rawProd && rawProd._customMicronutrients) || null,
    _photoRemoved: Boolean((savedMeta && savedMeta.photoRemoved) || (rawProd && rawProd._photoRemoved)),
    nutriments: mergedNut
  };
}

function normalizeArchiveItems(list) {
  if (!Array.isArray(list)) return [];
  return list.filter(item => item && typeof item === "object").map((item, idx) => {
    const code = String(item.code || item.raw?.code || "").trim();
    const store = String(item.store || "").trim();
    return { ...item, code, store, id: String(item.id || "").trim() || makeEntryId(code, store, idx) };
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
      for (const item of normalizeArchiveItems(JSON.parse(raw))) {
        if (!mergedById.has(item.id)) { mergedById.set(item.id, item); changed = true; }
      }
    }
    const finalList = Array.from(mergedById.values());
    if (changed || rawCurrent === null) localStorage.setItem(STORAGE_KEY, JSON.stringify(finalList));
    return finalList;
  } catch (e) {
    return [];
  }
}

function getArchive() {
  return migrateArchiveIfNeeded();
}

function renderSameCodeArchiveBanner(p) {
  const banner = $("sameCodeArchiveBanner");
  if (!banner) return;
  const code = String(p?.code || "").trim();
  if (!code) { banner.classList.add("hidden"); banner.innerHTML = ""; return; }
  const activeStore = $("storeInput")?.value.trim() || "";
  const currentEntryKey = currentEntryId || makeEntryId(code, activeStore);
  const matches = getArchive().filter(x => String(x.code || "").trim() === code && String(x.id) !== String(currentEntryKey));
  if (!matches.length) { banner.classList.add("hidden"); banner.innerHTML = ""; return; }

  const portion = Math.max(1, Math.min(2000, Number($("portion")?.value) || 100));
  const curEv = evaluateProduct(p, portion);
  const curPriceRaw = parseFloat($("priceInput")?.value);
  const curWeightRaw = parseFloat($("packWeight")?.value);
  const curPrice = Number.isFinite(curPriceRaw) && curPriceRaw > 0 ? curPriceRaw : null;
  const curWeight = Number.isFinite(curWeightRaw) && curWeightRaw > 0 ? curWeightRaw : null;
  const curUnitPrice = (curPrice && curWeight) ? (curPrice / curWeight) * 1000 : curPrice;

  const candidates = [
    { label: activeStore ? `Scansione attuale (${activeStore})` : "Scansione attuale", store: activeStore || "Attuale", score: curEv.rankPoints, price: curPrice, unitPrice: curUnitPrice, hasWeight: Boolean(curPrice && curWeight), isCurrent: true },
    ...matches.map(m => {
      const mProd = hydrateProductState(m.raw, m, m.code);
      const mEv = evaluateProduct(mProd, m.portion || portion);
      const mPrice = (typeof m.price === "number" && m.price > 0) ? m.price : (parseFloat(m.price) > 0 ? parseFloat(m.price) : null);
      const mWeight = (typeof m.packWeight === "number" && m.packWeight > 0) ? m.packWeight : null;
      return { label: m.store ? `In Archivio (${m.store})` : "In Archivio", store: m.store || "Archivio", score: mEv.rankPoints, price: mPrice, unitPrice: (mPrice && mWeight) ? (mPrice / mWeight) * 1000 : mPrice, hasWeight: Boolean(mPrice && mWeight), isCurrent: false };
    })
  ];
  const sorted = [...candidates].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.unitPrice !== null && b.unitPrice !== null) return a.unitPrice - b.unitPrice;
    if (a.unitPrice !== null) return -1;
    if (b.unitPrice !== null) return 1;
    return 0;
  });
  const best = sorted[0], second = sorted[1];
  let verdict = "";
  if (best.score > second.score) {
    verdict = `Conviene <b>${esc(best.label)}</b> per qualità migliore (<b>${best.score}/100</b> vs ${second.score}/100).`;
  } else if (best.unitPrice !== null && second.unitPrice !== null && Math.abs(best.unitPrice - second.unitPrice) >= 0.01) {
    const unitTag = (best.hasWeight && second.hasWeight) ? "/kg-l" : "";
    verdict = `Stessa qualità (<b>${best.score}/100</b>): conviene <b>${esc(best.label)}</b> perché costa meno (<b>${fmtEuro(best.unitPrice)}${unitTag}</b> vs ${fmtEuro(second.unitPrice)}${unitTag}).`;
  } else {
    verdict = `Stessa qualità (<b>${best.score}/100</b>) tra le rilevazioni salvate.`;
  }
  banner.classList.remove("hidden");
  banner.innerHTML = `
    <div class="traffic-card" style="border-left:4px solid #0284c7;background:rgba(2,132,199,0.06)">
      <div class="traffic-heading">Stesso codice in altri supermercati</div>
      <p style="margin:6px 0">${verdict}</p>
      <ul style="margin:6px 0 0;padding-left:18px;font-size:0.88rem">
        ${candidates.map(c => `<li><b>${esc(c.label)}:</b> ${c.score}/100 · ${c.price !== null ? `${fmtEuro(c.price)}${c.hasWeight ? ` (${fmtEuro(c.unitPrice)}/kg-l)` : ""}` : "prezzo n.d."}${c === best ? ` <span class="badge green" style="margin-left:4px">Migliore</span>` : ""}</li>`).join("")}
      </ul>
    </div>`;
}

// Controlla compatibilità di genere E sottotipo (es. pane vs pangrattato, frutta vs funghi/verdure)
function areProductsComparable(prodA, genreA, subA, prodB, genreB, subB) {
  if (genreA !== genreB) return false;
  if (genreA === "Pasta, pane e derivati") {
    if (subA === "breadcrumbs" || subB === "breadcrumbs") return subA === subB;
    if (subA === "bread" || subB === "bread") return subA === subB;
  }
  if (genreA === "Frutta e Verdura") {
    if (subA === "fruit" || subB === "fruit") return subA === subB;
    if (subA === "vegetable" || subB === "vegetable") return subA === subB;
  }
  return true;
}

function renderBetterInArchiveBanner(p, curEv) {
  const banner = $("betterInArchiveBanner");
  if (!banner) return;
  const genre = resolveGenre(p);
  const subtype = resolveSubtype(p);
  const code = String(p?.code || "").trim();
  const activeStoreKey = normalizeStoreKey($("storeInput")?.value.trim() || "");

  const candidates = getArchive()
    .filter(item => String(item.code || "").trim() !== code)
    .map(item => {
      const prod = hydrateProductState(item.raw, item, item.code);
      const candObj = { ...prod, genre: item.genre || prod.genre || "", product_name_it: item.name || prod.product_name_it || "", product_name: item.name || prod.product_name || "", brands: item.brand || prod.brands || "" };
      const itemGenre = resolveGenre(candObj);
      const itemSubtype = resolveSubtype(candObj);
      const ev = evaluateProduct(prod, item.portion || 100);
      const price = (typeof item.price === "number" && item.price > 0) ? item.price : (parseFloat(item.price) > 0 ? parseFloat(item.price) : null);
      const weight = (typeof item.packWeight === "number" && item.packWeight > 0) ? item.packWeight : null;
      const unitPrice = (price && weight) ? (price / weight) * 1000 : null;
      return { item, prod, ev, itemGenre, itemSubtype, price, weight, unitPrice, storeKey: normalizeStoreKey(item.store) };
    })
    .filter(c => areProductsComparable(p, genre, subtype, c.prod, c.itemGenre, c.itemSubtype) && c.ev.rankPoints > curEv.rankPoints);

  candidates.sort((a, b) => {
      const diff = b.ev.rankPoints - a.ev.rankPoints;
      if (diff !== 0) return diff;
      const ua = a.pricePerKg ?? a.validPrice ?? Infinity;
      const ub = b.pricePerKg ?? b.validPrice ?? Infinity;
      return ua - ub;
    });
  const topArchive = candidates.slice(0, 3);
  const catKey = typeof detectProductCategoryKey === "function" ? detectProductCategoryKey(p) : "general";
  const curatedAlts = (typeof ITALIAN_SUPERMARKET_ALTERNATIVES !== "undefined"
    ? (ITALIAN_SUPERMARKET_ALTERNATIVES[catKey] || ITALIAN_SUPERMARKET_ALTERNATIVES.general || [])
    : []).slice(0, 3);

  banner.classList.remove("hidden");
  banner.className = "banner";

  if (topArchive.length > 0) {
    const best = topArchive[0];
    const diffPts = best.ev.rankPoints - curEv.rankPoints;
    const storeNote = best.item.store ? ` · <b>${esc(best.item.store)}</b>` : "";
    const priceNote = best.price !== null ? ` · ${fmtEuro(best.price)}` : "";
    const sugarNote = (best.ev.pSugars !== null && curEv.pSugars !== null)
      ? ` · Zuccheri: ${fmt(best.ev.pSugars)} vs ${fmt(curEv.pSugars)}`
      : "";
    const listHtml = topArchive.map(c => {
      const sTxt = c.item.store ? ` (${esc(c.item.store)})` : "";
      const pTxt = c.price !== null ? ` · ${fmtEuro(c.price)}` : "";
      return `<li><a href="#" class="alt-archive-link" data-entry-id="${esc(c.item.id)}"><b>${esc(c.item.name || "Prodotto")}</b></a>${sTxt}${pTxt} — <b>${c.ev.rankPoints}/100</b></li>`;
    }).join("");

    banner.innerHTML = `
      <div><b>Alternative migliori trovate in Archivio (+${diffPts} pt sul migliore):</b></div>
      <div style="margin-top:4px">Spicca <b>${esc(best.item.name || "Prodotto")}</b> (${best.ev.rankPoints}/100${storeNote}${priceNote}${sugarNote}).</div>
      <ul style="margin:6px 0 6px 18px;padding:0">${listHtml}</ul>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">
        <button type="button" class="secondary alt-open-tab-btn" style="padding:5px 10px;font-size:0.82rem">Vedi tutte le alternative (${esc(genre)})</button>
      </div>`;
  } else {
    const curListHtml = curatedAlts.length
      ? `<ul style="margin:6px 0 6px 18px;padding:0">${curatedAlts.map(a => `<li><b>${esc(a.name)}</b>: <span class="muted">${esc(a.benefit)}</span></li>`).join("")}</ul>`
      : "";
    banner.innerHTML = `
      <div><b>Verifica alternative migliori (${curEv.rankPoints}/100):</b> al momento in Archivio non risultano prodotti comparabili con punteggio superiore a questo (${curEv.rankPoints}/100).</div>
      ${curListHtml}
      <div style="margin-top:6px">
        <button type="button" class="secondary alt-open-tab-btn" style="padding:5px 10px;font-size:0.82rem">Esplora alternative (${esc(genre)})</button>
      </div>`;
  }

  banner.querySelectorAll(".alt-archive-link").forEach(a => {
    a.onclick = e => {
      e.preventDefault();
      const target = getArchive().find(x => String(x.id) === String(a.dataset.entryId));
      if (target) openSavedArchiveEntry(target);
    };
  });
  banner.querySelectorAll(".alt-open-tab-btn").forEach(btn => {
    btn.onclick = () => {
      switchTab("tabAlt");
      loadAlternatives();
    };
  });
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
    note.textContent = `Prezzo al kg/l: ${fmtEuro(perKg)} · Costo porzione (${portion} g/ml): ${fmtEuro(perPortion)}`;
  } else {
    note.textContent = `Prezzo confezione: ${fmtEuro(price)} (inserisci il peso/volume in g o ml per calcolare il prezzo al kg/l).`;
  }
}

function openSavedArchiveEntry(item, feedbackMsg = "") {
  if (!item) return;
  try {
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
    
  window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (e) {
    alert("Impossibile aprire la scheda del prodotto.");
  }
}

function createManualProductDraft(code) {
  return {
    code, product_name: `Prodotto (${code})`, product_name_it: `Prodotto (${code})`,
    brands: "", quantity: "", categories_tags: [],
    nutriments: { "energy-kcal_100g": null, fat_100g: null, "saturated-fat_100g": null, carbohydrates_100g: null, sugars_100g: null, fiber_100g: null, proteins_100g: null, salt_100g: null, alcohol_100g: null },
    ingredients_text_it: "", _manualDraft: true, _manualEdited: false
  };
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
  const exactStoreEntry = savedMeta || allSameCode.find(x => normalizeStoreKey(x.store) === activeStoreKey) || null;
  const templateEntry = exactStoreEntry || allSameCode[0] || null;

  if (exactStoreEntry && !forceRemote) {
    openSavedArchiveEntry(exactStoreEntry, `Caricato dal tuo Archivio${exactStoreEntry.store ? ` (${exactStoreEntry.store})` : ""}.`);
    return;
  }
  if (templateEntry && !exactStoreEntry && !forceRemote) {
    const clonedProd = hydrateProductState(templateEntry.raw, templateEntry, code);
    currentProduct = clonedProd;
    currentEntryId = makeEntryId(code, activeStore);
    manualSaveFeedback = `Prodotto già in archivio (${templateEntry.store || "altro negozio"}): inserisci prezzo di ${activeStore || "questo negozio"} e salva.`;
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
  if ($("search")) { $("search").disabled = true; $("search").textContent = "Cerco…"; }
  try {
    const fields = "code,product_name,product_name_it,brands,quantity,product_quantity,product_quantity_unit,image_front_url,image_front_small_url,image_url,nutriments,ingredients_text,ingredients_text_it,ingredients_text_de,additives_tags,nova_group,categories_tags";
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
    if ($("search")) { $("search").disabled = false; $("search").textContent = "Cerca prodotto"; }
  }
}

function renderManualNutrientsEditor(p) {
  const n = p.nutriments || {};
  const kcalDirect = val(n, ["energy-kcal_100g"]);
  const energyKj = val(n, ["energy-kj_100g"]);
  const kcalVal = kcalDirect !== null ? Math.round(kcalDirect * 10) / 10 : (energyKj !== null ? Math.round((energyKj / 4.184) * 10) / 10 : null);
  const statusNote = p._manualEdited
    ? `<div style="margin-top:6px;font-size:0.85rem;font-weight:600;color:#0d9488">Dati personalizzati attivi.</div>`
    : `<div class="muted" style="margin-top:6px;font-size:0.84rem">Se un dato online è errato o mancante, correggilo qui sotto (valori per 100 g/ml).</div>`;
  const feedbackHtml = manualSaveFeedback
    ? `<div style="margin-top:8px;padding:6px 8px;border-radius:6px;background:rgba(13,148,136,0.12);font-size:0.86rem;font-weight:600">${esc(manualSaveFeedback)}</div>`
    : "";
  return `
    <div id="manualNutrientsBox" class="traffic-card" style="margin-bottom:10px;border-left:4px solid #475569">
      <div class="traffic-heading">Correzione manuale (per 100 g / 100 ml)</div>
      ${statusNote}
      <div style="margin-top:8px;display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px">
        <label style="font-size:0.82rem;margin:0">Nome prodotto<input id="edTitle" type="text" value="${esc(p.product_name_it || p.product_name || "")}"></label>
        <label style="font-size:0.82rem;margin:0">Marca<input id="edBrand" type="text" value="${esc(p.brands || "")}"></label>
      </div>
      <div style="margin-top:8px;display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:8px">
        <label style="font-size:0.8rem;margin:0">Kcal<input id="edKcal" type="number" step="0.1" value="${kcalVal ?? ""}"></label>
        <label style="font-size:0.8rem;margin:0">Grassi g<input id="edFat" type="number" step="0.1" value="${val(n, ["fat_100g"]) ?? ""}"></label>
        <label style="font-size:0.8rem;margin:0">Saturi g<input id="edSat" type="number" step="0.1" value="${val(n, ["saturated-fat_100g"]) ?? ""}"></label>
        <label style="font-size:0.8rem;margin:0">Carbo g<input id="edCarbs" type="number" step="0.1" value="${val(n, ["carbohydrates_100g"]) ?? ""}"></label>
        <label style="font-size:0.8rem;margin:0">Zuccheri g<input id="edSugars" type="number" step="0.1" value="${val(n, ["sugars_100g"]) ?? ""}"></label>
        <label style="font-size:0.8rem;margin:0">Fibre g<input id="edFiber" type="number" step="0.1" value="${val(n, ["fiber_100g"]) ?? ""}"></label>
        <label style="font-size:0.8rem;margin:0">Proteine g<input id="edProtein" type="number" step="0.1" value="${val(n, ["proteins_100g"]) ?? ""}"></label>
        <label style="font-size:0.8rem;margin:0">Sale g<input id="edSalt" type="number" step="0.01" value="${val(n, ["salt_100g"]) ?? ""}"></label>
        <label style="font-size:0.8rem;margin:0">Alcol %<input id="edAlcohol" type="number" step="0.1" min="0" max="100" value="${val(n, ["alcohol_100g", "alcohol_value", "alcohol"]) ?? ""}"></label>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">
        <button type="button" id="applyManualNutrientsBtn" class="secondary" style="padding:7px 12px;font-size:0.85rem">Aggiorna e salva</button>
        <button type="button" id="reloadRemoteBtn" class="secondary" style="padding:7px 12px;font-size:0.85rem">Ricarica online</button>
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

function sanitizeManualOverrides(p, newTitle, newBrand) {
  const prevTitle = String(p.product_name_it || p.product_name || "").trim();
  if (newTitle) { p.product_name_it = newTitle; p.product_name = newTitle; }
  if (newBrand !== undefined) p.brands = newBrand;
  if (newTitle && newTitle !== prevTitle) {
    p.categories_tags = [];
    p.nova_group = null;
  }
}

function compressImageFileToDataUrl(file, maxSide = 720, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Lettura file fallita"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Immagine non valida"));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) { height = Math.round((height * maxSide) / width); width = maxSide; }
          else { width = Math.round((width * maxSide) / height); height = maxSide; }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width; canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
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
      archive[idx] = { ...archive[idx], img: getEffectiveProductImage(currentProduct), customImg: currentProduct._photoRemoved ? "" : (currentProduct._customImg || null),
      customMicronutrients: currentProduct._customMicronutrients || null, photoRemoved: Boolean(currentProduct._photoRemoved), raw: currentProduct };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(archive));
    }
  } catch (e) {}
}

function ensurePhotoControls() {
  const mount = $("photoControlsMount");
  if (!mount) return;
  if (!$("photoControlsWrap")) {
    const wrap = document.createElement("div");
    wrap.id = "photoControlsWrap";
    wrap.style.cssText = "display:flex;flex-wrap:wrap;gap:6px";
    wrap.innerHTML = `<input type="file" id="customPhotoInput" accept="image/*" style="display:none"><button type="button" id="changePhotoBtn" class="secondary" style="padding:6px 11px;font-size:0.82rem">Cambia / Aggiungi foto</button><button type="button" id="removePhotoBtn" class="secondary" style="padding:6px 11px;font-size:0.82rem">Rimuovi foto</button>`;
    mount.appendChild(wrap);
    $("changePhotoBtn").onclick = () => $("customPhotoInput")?.click();
    $("customPhotoInput").onchange = async e => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file || !currentProduct) return;
      try {
        currentProduct._customImg = await compressImageFileToDataUrl(file);
        currentProduct._photoRemoved = false;
        manualSaveFeedback = "Foto aggiornata!";
        persistCurrentPhotoState();
        renderProduct(currentProduct);
      } catch (err) {
        alert("Impossibile caricare l'immagine.");
      }
    };
    $("removePhotoBtn").onclick = () => {
      if (!currentProduct) return;
      currentProduct._customImg = null;
      currentProduct._photoRemoved = true;
      currentProduct.image_front_url = "";
      currentProduct.image_front_small_url = "";
      currentProduct.image_url = "";
      persistCurrentPhotoState();
      renderProduct(currentProduct);
    };
  }
}

function ensureSmartPanelsContainer() {
  let host = $("smartCoachPanels");
  if (!host && $("result")) {
    host = document.createElement("div");
    host.id = "smartCoachPanels";
    host.style.marginTop = "14px";
    const traffic = $("trafficLights");
    if (traffic && traffic.parentNode) traffic.parentNode.insertBefore(host, traffic.nextSibling);
    else $("result").appendChild(host);
  }
  return host;
}

function bindManualNutrientsEvents() {
  const applyBtn = $("applyManualNutrientsBtn");
  if (applyBtn) applyBtn.onclick = () => saveCurrentToArchive(true);
  const reloadBtn = $("reloadRemoteBtn");
  if (reloadBtn) {
    reloadBtn.onclick = () => {
      if (!currentProduct?.code) return;
      if (confirm("Vuoi scaricare di nuovo i dati originali da Open Food Facts?")) findProduct(currentProduct.code, null, true);
    };
  }
}

function renderSmartCoachPanels(p, ev, portion) {
  const host = ensureSmartPanelsContainer();
  if (!host) return;
  let extraHtml = "";
  try {
    const advice = typeof buildPortionAndTherapyAdvice === "function" ? buildPortionAndTherapyAdvice(p, ev, portion) : null;
    const tailoredPlan = typeof buildTailoredProductPlan === "function" ? buildTailoredProductPlan(p, ev, portion) : null;
    const portionHtml = advice ? `<div class="traffic-card" style="margin-bottom:10px;border-left:4px solid #2563eb"><div class="traffic-heading">Porzione &amp; Zuccheri</div><p style="margin:6px 0">${advice.sugarSentence}</p><p style="margin:6px 0">${advice.portionSentence}</p><p class="hint" style="margin:6px 0 0">${esc(advice.therapyNote)}</p></div>` : "";
    const flagsHtml = ev.redFlags.length ? `<div class="traffic-card" style="margin-bottom:10px;border-left:4px solid #dc2626"><div class="traffic-heading">Segnalazioni Ingredienti &amp; Valori (${ev.redFlags.length})</div>${ev.redFlags.map(f => `<div style="margin-top:8px;padding-top:6px;border-top:1px solid rgba(0,0,0,0.08)"><span class="badge ${f.level}" style="margin-bottom:4px"><span class="dot ${f.level}"></span> ${esc(f.title)}</span><p class="traffic-reason" style="margin:4px 0 0">${esc(f.detail)}</p></div>`).join("")}</div>` : "";
    const tailoredHtml = tailoredPlan ? `<div class="traffic-card" style="margin-bottom:10px;border-left:4px solid #0d9488"><div class="traffic-heading">Momento &amp; Abbinamento</div><p style="margin:6px 0"><b>Momento:</b> ${esc(tailoredPlan.bestTiming)}</p><ul style="margin:4px 0 8px;padding-left:18px">${tailoredPlan.pairingSteps.map(step => `<li style="margin-bottom:4px">${esc(step)}</li>`).join("")}</ul><div style="padding:8px;border-radius:8px;background:rgba(13,148,136,0.09)"><b>${esc(tailoredPlan.recipe.title)}</b><div class="muted" style="margin-top:3px">${esc(tailoredPlan.recipe.steps)}</div></div></div>` : "";
    extraHtml = portionHtml + flagsHtml + tailoredHtml;
  } catch (e) {}
  host.innerHTML = renderManualNutrientsEditor(p) + extraHtml;
  bindManualNutrientsEvents();
}


function renderMicronutrientsSection(p) {
  if (typeof getMicronutrientProfile !== "function") return "";
  const prof = getMicronutrientProfile(p);
  const cm = p?._customMicronutrients || {};
  const tableHtml = prof ? `
    <div style="overflow-x:auto;margin-top:8px">
      <table class="compare-table" style="width:100%;font-size:0.88rem">
        <thead><tr><th style="width:28%">Voce</th><th>Valore / Profilo per 100 g (${esc(prof.source)})</th></tr></thead>
        <tbody>
          <tr><td><b>Acqua</b></td><td>${esc(prof.water)}</td></tr>
          <tr><td><b>Minerali</b></td><td>${esc(prof.minerals)}</td></tr>
          <tr><td><b>Vitamine</b></td><td>${esc(prof.vitamins)}</td></tr>
          <tr><td><b>Antiossidanti</b></td><td>${esc(prof.antioxidants)}</td></tr>
        </tbody>
      </table>
    </div>` : `<div class="muted" style="font-size:0.84rem;margin-top:6px">Prodotto non ancora nella lista base (frutta, verdura, frutta secca, pesce). Puoi inserire qui sotto acqua, minerali, vitamine e antiossidanti.</div>`;

  return `
    <div id="microBox" class="card" style="margin-top:12px;padding:12px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <b>Acqua, minerali, vitamine e antiossidanti</b>
        <button type="button" id="toggleMicroEditBtn" class="secondary" style="padding:4px 9px;font-size:0.78rem">Modifica / Inserisci</button>
      </div>
      ${tableHtml}
      <div id="microEditor" class="hidden" style="margin-top:10px;display:none;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px">
        <label style="font-size:0.8rem">Acqua<input id="microWater" type="text" value="${esc(cm.water || "")}" placeholder="es. 86 g/100 g"></label>
        <label style="font-size:0.8rem">Minerali<input id="microMinerals" type="text" value="${esc(cm.minerals || "")}" placeholder="es. Potassio 110 mg"></label>
        <label style="font-size:0.8rem">Vitamine<input id="microVitamins" type="text" value="${esc(cm.vitamins || "")}" placeholder="es. Vit. C 5 mg"></label>
        <label style="font-size:0.8rem">Antiossidanti<input id="microAntiox" type="text" value="${esc(cm.antioxidants || "")}" placeholder="es. Quercetina"></label>
        <div style="grid-column:1/-1;display:flex;gap:8px">
          <button type="button" id="saveMicroBtn" style="padding:6px 12px;font-size:0.84rem">Salva valori extra</button>
        </div>
      </div>
    </div>`;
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
  if ($("heroPhotoBox") && $("prodImg")) {
    if (imgUrl) {
      $("prodImg").src = imgUrl;
      $("heroPhotoBox").classList.remove("hidden");
      $("prodImg").onclick = () => openImageModal(imgUrl, p.product_name_it || p.product_name);
    } else {
      $("prodImg").removeAttribute("src");
      $("heroPhotoBox").classList.add("hidden");
    }
  }
  const badge = $("overallBadge");
  if (badge) { badge.className = `badge ${ev.rankColor}`; badge.innerHTML = `<span class="dot ${ev.rankColor}"></span> ${ev.rankText}`; }

  renderSameCodeArchiveBanner(p);
  renderBetterInArchiveBanner(p, ev);

  if ($("trafficLights")) {
    $("trafficLights").innerHTML = `
      <div class="traffic-card"><div class="traffic-heading"><span class="dot ${ev.diabetes.color}"></span> Diabete / Glicemia</div><p class="traffic-status">${ev.diabetes.label}</p><p class="traffic-reason">${esc(ev.diabetes.reason)}</p></div>
      <div class="traffic-card"><div class="traffic-heading"><span class="dot ${ev.liver.color}"></span> Fegato grasso</div><p class="traffic-status">${ev.liver.label}</p><p class="traffic-reason">${esc(ev.liver.reason)}</p></div>`;
  }
  renderSmartCoachPanels(p, ev, portion);

  const rows = [["Energia kcal", ev.kcal, "kcal"], ["Grassi g", ev.fat, "g"], ["di cui grassi saturi g", ev.sat, "g"], ["Carboidrati g", ev.carbs, "g"], ["di cui zuccheri g", ev.sugars, "g"], ["Fibre g", ev.fiber, "g"], ["Proteine g", ev.protein, "g"], ["Sale g", ev.salt, "g"]];
  if ($("metrics")) {
    const perPortionHtml = rows.map(([l, v, u]) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:3px 0;border-bottom:1px solid rgba(0,0,0,0.06)"><span>${esc(l)}</span><b>${fmt(per(v, portion), u)}</b></div>`).join("");
    const per100Html = rows.map(([l, v, u]) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:3px 0;border-bottom:1px solid rgba(0,0,0,0.06)"><span>${esc(l)}</span><b>${fmt(v, u)}</b></div>`).join("");
    $("metrics").innerHTML = `
      <div class="metric" style="text-align:left"><small><b>Per porzione (${portion} g/ml)</b></small><div style="margin-top:6px;font-size:0.86rem">${perPortionHtml}</div></div>
      <div class="metric" style="text-align:left"><small><b>Per 100 g / 100 ml</b></small><div style="margin-top:6px;font-size:0.86rem">${per100Html}</div></div>`;
  }

  if ($("additivesBox")) {
    const ingRaw = `${p?.ingredients_text_it || ""} ${p?.ingredients_text || ""} ${p?.ingredients_text_de || ""}`.trim();
    const addList = Array.isArray(ev.additives) ? ev.additives : [];
    if (addList.length) {
      $("additivesBox").innerHTML = addList.map(a => {
        const color = a.risk === "none" ? "green" : a.risk === "limited" ? "orange" : "red";
        return `<div class="additive-row"><span><b>${esc(a.code)}</b> · ${esc(a.name)}</span><span class="badge ${color}">${esc(a.label)}</span></div>`;
      }).join("");
    } else {
      $("additivesBox").innerHTML = ingRaw
        ? `<p class="muted" style="margin:0">Nessun additivo rilevato nell'elenco ingredienti.</p>`
        : `<p class="muted" style="margin:0"><b>ingr. n.d. (da verificare in etichetta)</b>: incolla o scrivi gli ingredienti qui sotto e premi "Aggiorna additivi da ingredienti".</p>`;
    }
  }

  if ($("scaleDetail")) $("scaleDetail").classList.add("hidden");
  if ($("factorList")) {
    $("factorList").innerHTML = ev.factors.map((f, idx) => `<button type="button" class="item-btn" data-fidx="${idx}"><span><b>${f.positive ? "Favorevole" : "Da valutare"}:</b> ${esc(f.name)}</span><span><b>${esc(f.valueText)}</b> ▸</span></button>`).join("");
    $("factorList").querySelectorAll(".item-btn").forEach(btn => {
      btn.onclick = () => {
        const f = ev.factors[Number(btn.dataset.fidx)];
        const box = $("scaleDetail");
        if (!box) return;
        box.classList.remove("hidden");
        box.innerHTML = `<b>${esc(f.name)}: ${esc(f.valueText)} (porzione ${portion} g/ml)</b><div class="scale-bar"><div class="scale-pin" style="left:${f.pct}%"></div></div><div class="scale-labels"><span>${esc(f.minLabel)}</span><span>${esc(f.midLabel)}</span><span>${esc(f.maxLabel)}</span></div><p class="hint" style="margin:8px 0 0">${esc(f.note)}</p>`;
      };
    });
  }
  if ($("diabetes")) $("diabetes").innerHTML = `<p><b>Carboidrati porzione:</b> ${fmt(ev.pCarbs)} (di cui zuccheri ${fmt(ev.pSugars)}, fibre ${fmt(ev.pFiber)}, proteine ${fmt(ev.pProtein)}).</p>`;
  if ($("liver")) $("liver").innerHTML = `<p><b>Grassi porzione:</b> ${fmt(ev.pFat)} (di cui grassi saturi ${fmt(ev.pSat)}). Punteggio di merito: <b>${ev.rankPoints}/100</b> (${esc(ev.meritSummary)}).</p>`;
  const missing = [ev.kcal, ev.fat, ev.sat, ev.carbs, ev.sugars, ev.fiber, ev.protein, ev.salt].filter(x => x === null).length;
  if ($("warning")) { $("warning").classList.toggle("hidden", missing < 2 || ev.simpleFood); $("warning").textContent = "Valori nutrizionali parziali o assenti: verifica l'etichetta fisica e completa i campi se necessario."; }
  if ($("ingredients")) $("ingredients").value = p.ingredients_text_it || p.ingredients_text || "";
  if ($("result")) { $("result").classList.remove("hidden"); $("result").scrollIntoView({ behavior: "smooth", block: "start" }); }

  // Riquadro acqua, minerali, vitamine e antiossidanti (solo informativo)
  try {
    const host = $("additivesBox") || $("scaleDetail") || $("result") || document.querySelector("#viewScan .card:last-child");
    if (host) {
      let wrap = document.getElementById("microHost");
      if (!wrap) {
        wrap = document.createElement("div");
        wrap.id = "microHost";
        host.insertAdjacentElement("afterend", wrap);
      }
      wrap.innerHTML = renderMicronutrientsSection(p);
      const tBtn = document.getElementById("toggleMicroEditBtn");
      const ed = document.getElementById("microEditor");
      if (tBtn && ed) {
        tBtn.onclick = () => {
          const isHidden = ed.style.display === "none";
          ed.style.display = isHidden ? "grid" : "none";
          ed.classList.toggle("hidden", !isHidden);
        };
      }
      const sBtn = document.getElementById("saveMicroBtn");
      if (sBtn) {
        sBtn.onclick = () => {
          const custom = {
            water: (document.getElementById("microWater")?.value || "").trim(),
            minerals: (document.getElementById("microMinerals")?.value || "").trim(),
            vitamins: (document.getElementById("microVitamins")?.value || "").trim(),
            antioxidants: (document.getElementById("microAntiox")?.value || "").trim()
          };
          p._customMicronutrients = custom;
          if (currentProduct) currentProduct._customMicronutrients = custom;
          const entryId = currentEntryId || makeEntryId(p.code, $("storeInput")?.value.trim() || "");
          const arch = getArchive();
          const idx = arch.findIndex(x => String(x.id) === String(entryId));
          if (idx !== -1) {
            arch[idx].customMicronutrients = custom;
            arch[idx].raw = { ...(arch[idx].raw || {}), _customMicronutrients: custom };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(arch));
          }
          renderProduct(p);
        };
      }
    }
  } catch (e) {
    console.warn("microHost render error:", e);
  }
}

function saveCurrentToArchive(silent = false) {
  if (!currentProduct) return;
  const newTitle = $("edTitle") ? $("edTitle").value.trim() : "";
  const newBrand = $("edBrand") ? $("edBrand").value.trim() : undefined;
  sanitizeManualOverrides(currentProduct, newTitle, newBrand);
  if ($("ingredients")) {
    const ingVal = $("ingredients").value.trim();
    currentProduct.ingredients_text_it = ingVal;
    currentProduct.ingredients_text = ingVal;
    currentProduct._origIngredientsText = ingVal;
  }
  const parseOpt = id => {
    const el = $(id);
    if (!el) return undefined;
    const raw = el.value;
    if (raw === undefined || String(raw).trim() === "") return null;
    const num = Number(String(raw).replace(",", "."));
    return Number.isFinite(num) ? num : null;
  };
  const edKcal = parseOpt("edKcal");
  if (edKcal !== undefined) {
    currentProduct._manualEdited = true;
    currentProduct.nutriments = {
      "energy-kcal_100g": edKcal,
      fat_100g: parseOpt("edFat") ?? null,
      "saturated-fat_100g": parseOpt("edSat") ?? null,
      carbohydrates_100g: parseOpt("edCarbs") ?? null,
      sugars_100g: parseOpt("edSugars") ?? null,
      fiber_100g: parseOpt("edFiber") ?? null,
      proteins_100g: parseOpt("edProtein") ?? null,
      salt_100g: parseOpt("edSalt") ?? null,
      alcohol_100g: parseOpt("edAlcohol") ?? null
    };
  }
  const portion = Math.max(1, Math.min(2000, Number($("portion")?.value) || 100));
  const packWeight = parseFloat($("packWeight")?.value) || null;
  const price = parseFloat($("priceInput")?.value) || null;
  const store = $("storeInput")?.value.trim() || "";
  try { if (store) localStorage.setItem(LAST_STORE_KEY, store); } catch (e) {}
  const entryId = makeEntryId(currentProduct.code, store);
  currentEntryId = entryId;
  const ev = evaluateProduct(currentProduct, portion);
  const genre = resolveGenre(currentProduct);
  const archive = getArchive().filter(x => String(x.id) !== String(entryId));
  archive.unshift({
    id: entryId, code: currentProduct.code,
    name: currentProduct.product_name_it || currentProduct.product_name || "Prodotto",
    brand: currentProduct.brands || "", genre,
    img: getEffectiveProductImage(currentProduct),
    customImg: currentProduct._photoRemoved ? "" : (currentProduct._customImg || null),
    photoRemoved: Boolean(currentProduct._photoRemoved),
    portion, packWeight, price, store,
    _manualEdited: Boolean(currentProduct._manualEdited),
    rankColor: ev.rankColor, rankText: ev.rankText, rankPoints: ev.rankPoints,
    additives: ev.additives,
    customNutriments: buildCustomNutrientsSnapshot(currentProduct),
    raw: currentProduct
  });
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(archive)); } catch (e) {}
  manualSaveFeedback = store ? `Salvato in archivio per ${store}!` : "Salvato in archivio!";
  renderProduct(currentProduct);
  if (!silent) alert(store ? `Prodotto salvato in archivio per ${store}!` : "Prodotto salvato in archivio!");
}

function deleteArchiveItemsByIds(idsToDelete) {
  const idSet = new Set(Array.from(idsToDelete).map(String));
  if (!idSet.size) return;
  const nextArchive = getArchive().filter(x => !idSet.has(String(x.id)));
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(nextArchive)); } catch (e) {}
  idSet.forEach(id => selectedIds.delete(id));
  if (selectedIds.size < 2) $("compareBox")?.classList.add("hidden");
  renderArchive();
}

function updateCompareButtons() {
  const count = selectedIds.size;
  if ($("compareBtn")) { $("compareBtn").disabled = count < 2; $("compareBtn").textContent = `Confronta selezionati (${count})`; }
  if ($("deleteSelectedBtn")) { $("deleteSelectedBtn").classList.toggle("hidden", count === 0); $("deleteSelectedBtn").textContent = `Elimina selezionati (${count})`; }
  if ($("resetCompareBtn")) $("resetCompareBtn").classList.toggle("hidden", count === 0);
}

function updateStoreFilterDropdown(list) {
  const select = $("storeFilter");
  if (!select) return;
  const prev = select.value;
  const stores = [...new Set(list.map(x => String(x.store || "").trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "it"));
  select.innerHTML = `<option value="">Tutti i supermercati</option>` + stores.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join("");
  if (stores.includes(prev)) select.value = prev;
}

function renderArchive() {
  const rawList = getArchive();
  updateStoreFilterDropdown(rawList);
  const box = $("archiveList");
  if (!box) return;
  updateCompareButtons();

  const q = ($("archiveSearch")?.value || "").trim().toLowerCase();
  const storeFilter = $("storeFilter")?.value || "";
  const filteredRaw = rawList.filter(item => {
    const hay = `${item.name || ""} ${item.brand || ""} ${item.code || ""} ${item.store || ""}`.toLowerCase();
    return (!q || hay.includes(q)) && (!storeFilter || String(item.store || "").trim() === storeFilter);
  });

  if (!filteredRaw.length) {
    box.innerHTML = rawList.length
      ? `<p class="muted">Nessun prodotto corrisponde ai filtri.</p>`
      : `<p class="muted">Nessun prodotto salvato. Scansiona un codice e premi "Salva in Archivio".</p>`;
    return;
  }

  const enriched = filteredRaw.map(item => {
    const prod = hydrateProductState(item.raw, item, item.code);
    const ev = evaluateProduct(prod, item.portion || 100);
    const cand = { ...prod, genre: item.genre || prod.genre || "", product_name_it: item.name || prod.product_name_it || "", product_name: item.name || prod.product_name || "", brands: item.brand || prod.brands || "" };
    const genre = resolveGenre(cand);
    const subRank = resolveSubGenreRank(genre, cand);
    const displayImg = getEffectiveProductImage(prod) || (item.photoRemoved ? "" : (item.img || ""));
    return { item, prod, ev, genre, subRank, displayImg };
  });

  if (archiveSortMode === "merit") {
    enriched.sort((a, b) => b.ev.rankPoints - a.ev.rankPoints);
  } else {
    enriched.sort((a, b) => {
      const idxA = SECTION_ORDER.indexOf(a.genre), idxB = SECTION_ORDER.indexOf(b.genre);
      const posA = idxA === -1 ? SECTION_ORDER.length : idxA;
      const posB = idxB === -1 ? SECTION_ORDER.length : idxB;
      if (posA !== posB) return posA - posB;
      if (a.subRank !== b.subRank) return a.subRank - b.subRank;
      return b.ev.rankPoints - a.ev.rankPoints;
    });
  }

  const renderRow = ({ item, prod, ev, genre, displayImg }) => {
    const checked = selectedIds.has(String(item.id)) ? "checked" : "";
    const packLabel = item.packWeight ? ` · conf. ${item.packWeight} g/ml` : "";
    const unitPriceTxt = (item.price && item.packWeight) ? ` · <b style="color:#0f5132">${fmtEuro((item.price / item.packWeight) * 1000)}/kg-l</b>` : "";
    const priceInfo = item.price ? ` · <b>${fmtEuro(item.price)}</b>${packLabel}${unitPriceTxt}` : packLabel;
    const storeInfo = item.store ? ` · <b>${esc(item.store)}</b>` : "";
    return `
      <div class="archive-item">
        <input type="checkbox" class="cmp-check" data-id="${esc(item.id)}" ${checked} aria-label="Seleziona prodotto">
        ${displayImg ? `<img src="${esc(displayImg)}" class="prod-thumb" alt="">` : `<div class="prod-thumb"></div>`}
        <div class="archive-body" data-id="${esc(item.id)}">
          <b>${esc(item.name || "Prodotto")}</b>
          <div class="muted">${esc(item.brand || "")} · ${esc(genre)}${storeInfo} · porz. ${item.portion || 100} g/ml${priceInfo}</div>
          <div class="muted" style="margin-top:3px;font-size:0.83rem">Carbo ${fmt(ev.pCarbs)} · Zuccheri ${fmt(ev.pSugars)} · Fibre ${fmt(ev.pFiber)} · Saturi ${fmt(ev.pSat)}</div>
          <div class="muted" style="margin-top:2px;font-size:0.83rem"><b>Additivi:</b> ${formatAdditivesInline(prod, ev, true)}</div>
          <span class="badge ${ev.rankColor}" style="margin-top:5px"><span class="dot ${ev.rankColor}"></span> ${esc(ev.rankText)}</span>
        </div>
        <button type="button" class="secondary del-single-btn" data-id="${esc(item.id)}" style="padding:5px 8px;font-size:0.8rem;flex-shrink:0">Elimina</button>
      </div>`;
  };

  if (archiveSortMode === "genre") {
    const groups = new Map();
    for (const entry of enriched) {
      const gKey = SECTION_ORDER.includes(entry.genre) ? entry.genre : "Altro";
      if (!groups.has(gKey)) groups.set(gKey, []);
      groups.get(gKey).push(entry);
    }
    const orderedKeys = [
      ...SECTION_ORDER.filter(k => groups.has(k)),
      ...Array.from(groups.keys()).filter(k => !SECTION_ORDER.includes(k))
    ];
    const navHtml = `<div class="section-jump-bar" style="display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px">${
      orderedKeys.map((gName, i) => {
        const cnt = (groups.get(gName) || []).length;
        return `<button type="button" class="secondary sec-jump-btn" data-sec-idx="${i}" style="padding:4px 9px;font-size:0.78rem">${esc(gName)} (${cnt})</button>`;
      }).join("")
    }</div>`;
    box.innerHTML = navHtml + orderedKeys.map((gName, i) => {
      const entries = groups.get(gName) || [];
      return `<div id="archiveSec_${i}" style="margin-bottom:16px;scroll-margin-top:12px"><h4 style="margin:0 0 6px">${esc(gName)} (${entries.length})</h4>${entries.map(renderRow).join("")}</div>`;
    }).join("");
    box.querySelectorAll(".sec-jump-btn").forEach(btn => {
      btn.onclick = () => {
        const target = document.getElementById(`archiveSec_${btn.dataset.secIdx}`);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      };
    });
  } else {
    box.innerHTML = enriched.map(renderRow).join("");
  }
  if ($("archiveMsg")) {
    const modeLabel = archiveSortMode === "merit" ? "punteggio decrescente" : "ordine merceologico";
    $("archiveMsg").textContent = `Visualizzati ${enriched.length} prodotti · Ordinamento: ${modeLabel}.`;
  }

  box.querySelectorAll(".cmp-check").forEach(cb => {
    cb.onchange = () => {
      if (cb.checked) selectedIds.add(String(cb.dataset.id));
      else selectedIds.delete(String(cb.dataset.id));
      updateCompareButtons();
    };
  });
  box.querySelectorAll(".del-single-btn").forEach(btn => {
    btn.onclick = e => {
      e.stopPropagation();
      if (confirm("Vuoi eliminare questo prodotto dall'archivio?")) deleteArchiveItemsByIds([btn.dataset.id]);
    };
  });
  const openEntryById = idStr => {
    const list = getArchive();
    let found = list.find(x => String(x.id) === String(idStr));
    if (!found) {
      found = list.find(x => String(x.code || "") === String(idStr));
    }
    if (found) openSavedArchiveEntry(found);
  };
  box.querySelectorAll(".archive-body").forEach(el => {
    el.style.touchAction = "manipulation";
    el.addEventListener("click", ev => {
      ev.preventDefault();
      ev.stopPropagation();
      openEntryById(el.dataset.id);
    });
  });
}

function buildComparisonVerdict(rankedItems) {
  const top = rankedItems[0];
  const runnerUp = rankedItems[1];
  const highRiskTop = (top.ev.additives || []).filter(a => a.risk === "high").length;
  const highRiskRun = (runnerUp.ev.additives || []).filter(a => a.risk === "high").length;

  const tieAtTop = rankedItems.filter(x => x.ev.rankPoints === top.ev.rankPoints);
  if (tieAtTop.length > 1) {
    const withPrice = tieAtTop.filter(x => x.validPrice !== null);
    if (withPrice.length > 0) {
      withPrice.sort((a, b) => (a.pricePerKg ?? a.validPrice) - (b.pricePerKg ?? b.validPrice));
      const cheapest = withPrice[0];
      const cheapestLabel = cheapest.pricePerKg
        ? `${fmtEuro(cheapest.pricePerKg)}/kg-l (${fmtEuro(cheapest.validPrice)})`
        : fmtEuro(cheapest.validPrice);
      return `<div class="verdict-box">
        <div><b>Migliore per diabete tipo 2 e fegato grasso (parità di punteggio ${top.ev.rankPoints}/100):</b> a parità di profilo metabolico, spiccano <b>${esc(tieAtTop.map(x => x.item.name).join(" / "))}</b>; per convenienza vince <b>${esc(cheapest.item.name)}</b> (${cheapestLabel}).</div>
      </div>`;
    }
  }

  const reasons = [];
  if (top.ev.pSugars !== null && runnerUp.ev.pSugars !== null) {
    const diffSug = top.ev.pSugars - runnerUp.ev.pSugars;
    if (diffSug > 0.15) {
      reasons.push(`ha <b>+${diffSug.toLocaleString("it-IT", { maximumFractionDigits: 1 })} g</b> di zuccheri in più rispetto a ${esc(runnerUp.item.name)} (${fmt(top.ev.pSugars)} vs ${fmt(runnerUp.ev.pSugars)}), ma compensa altrove`);
    } else if (diffSug < -0.15) {
      reasons.push(`ha meno zuccheri (${fmt(top.ev.pSugars)} vs ${fmt(runnerUp.ev.pSugars)})`);
    }
  }
  if (top.ev.pFiber !== null && runnerUp.ev.pFiber !== null && top.ev.pFiber - runnerUp.ev.pFiber >= 0.3) {
    reasons.push(`più fibre (${fmt(top.ev.pFiber)} vs ${fmt(runnerUp.ev.pFiber)})`);
  }
  if (top.ev.pCarbs !== null && runnerUp.ev.pCarbs !== null && runnerUp.ev.pCarbs - runnerUp.ev.pCarbs <= -0.5) {
    reasons.push(`meno carboidrati (${fmt(top.ev.pCarbs)} vs ${fmt(runnerUp.ev.pCarbs)})`);
  }
  if (top.ev.pSat !== null && runnerUp.ev.pSat !== null && top.ev.pSat - runnerUp.ev.pSat <= -0.3) {
    reasons.push(`meno grassi saturi (${fmt(top.ev.pSat)} vs ${fmt(runnerUp.ev.pSat)})`);
  }
  if (highRiskTop < highRiskRun) {
    reasons.push(`meno additivi ad alto rischio (${highRiskTop} vs ${highRiskRun})`);
  }
  if (top.ev.diabetes.color !== runnerUp.ev.diabetes.color || top.ev.liver.color !== runnerUp.ev.liver.color) {
    reasons.push(`semafori più favorevoli (D:${top.ev.diabetes.color}/F:${top.ev.liver.color} vs D:${runnerUp.ev.diabetes.color}/F:${runnerUp.ev.liver.color})`);
  }

  const topDetail = (top.ev.meritReasons && top.ev.meritReasons.length) ? top.ev.meritReasons.join(", ") : "punteggio base";
  const runDetail = (runnerUp.ev.meritReasons && runnerUp.ev.meritReasons.length) ? runnerUp.ev.meritReasons.join(", ") : "punteggio base";
  const explanation = reasons.length ? reasons.join("; ") : "punteggio complessivo superiore sui parametri metabolici";

  return `<div class="verdict-box">
    <div><b>Più adatto per diabete tipo 2 e fegato grasso:</b> <b>${esc(top.item.name)}</b> (${top.ev.rankPoints}/100), davanti a <b>${esc(runnerUp.item.name)}</b> (${runnerUp.ev.rankPoints}/100).</div>
    <div class="muted" style="margin-top:4px;font-size:0.84rem"><b>Motivazione:</b> ${explanation}.</div>
    <div class="muted" style="margin-top:3px;font-size:0.8rem">Dettaglio punteggio — ${esc(top.item.name)}: ${esc(topDetail)} · ${esc(runnerUp.item.name)}: ${esc(runDetail)}.</div>
  </div>`;
}

function renderComparison() {
  const items = getArchive()
    .filter(x => selectedIds.has(String(x.id)))
    .map(item => {
      const prod = hydrateProductState(item.raw, item, item.code);
      const ev = evaluateProduct(prod, item.portion || 100);
      const validPrice = (typeof item.price === "number" && item.price > 0) ? item.price : (parseFloat(item.price) > 0 ? parseFloat(item.price) : null);
      const pricePerKg = (validPrice && item.packWeight) ? (validPrice / item.packWeight) * 1000 : null;
      return { item, ev, validPrice, pricePerKg, additivesSummary: formatAdditivesInline(prod, ev, false) };
    })
    .sort((a, b) => {
      const diff = b.ev.rankPoints - a.ev.rankPoints;
      if (diff !== 0) return diff;
      const qScore = (ev) => {
        const colors = [ev.diabetes?.color, ev.liver?.color];
        let s = 0;
        for (const c of colors) {
          if (c === "green") s += 2;
          else if (c === "orange") s += 1;
          else if (c === "red") s -= 2;
        }
        return s;
      };
      const qDiff = qScore(b.ev) - qScore(a.ev);
      if (qDiff !== 0) return qDiff;
      const aNd = a.additivesSummary.includes("n.d.") ? 1 : 0;
      const bNd = b.additivesSummary.includes("n.d.") ? 1 : 0;
      if (aNd !== bNd) return aNd - bNd;
      // Confronto nutrizionale diretto a parità di punteggio e semafori:
      // meno grassi saturi, meno zuccheri, meno carboidrati, più fibre
      const satA = a.ev.pSat ?? Infinity;
      const satB = b.ev.pSat ?? Infinity;
      if (satA !== satB) return satA - satB;
      const sugA = a.ev.pSugars ?? Infinity;
      const sugB = b.ev.pSugars ?? Infinity;
      if (sugA !== sugB) return sugA - sugB;
      const carbA = a.ev.pCarbs ?? Infinity;
      const carbB = b.ev.pCarbs ?? Infinity;
      if (carbA !== carbB) return carbA - carbB;
      const fibA = a.ev.pFiber ?? -1;
      const fibB = b.ev.pFiber ?? -1;
      if (fibA !== fibB) return fibB - fibA;
      const ua = a.pricePerKg ?? a.validPrice ?? Infinity;
      const ub = b.pricePerKg ?? b.validPrice ?? Infinity;
      return ua - ub;
    });
  if (items.length < 2) return;
  const box = $("compareBox");
  if (!box) return;
  box.classList.remove("hidden");

  const minUnitPriceByScore = {};
  items.forEach(({ ev, validPrice, pricePerKg }) => {
    const unitVal = pricePerKg ?? validPrice;
    if (unitVal !== null && (minUnitPriceByScore[ev.rankPoints] === undefined || unitVal < minUnitPriceByScore[ev.rankPoints])) {
      minUnitPriceByScore[ev.rankPoints] = unitVal;
    }
  });

  box.innerHTML = `
    <h3 style="margin-top:0">Confronto diretto (${items.length} prodotti)</h3>
    ${buildComparisonVerdict(items)}
    <div class="compare-wrap">
      <table class="compare-table">
        <thead><tr><th>Parametro</th>${items.map(({ item }, idx) => `<th><span style="display:inline-block;padding:1px 6px;border-radius:999px;background:#0f5132;color:#fff;font-size:0.75rem;margin-bottom:3px">${idx + 1}°</span><br>${esc(item.name)}<br><small class="muted">${esc(item.brand)}${item.store ? ` · ${esc(item.store)}` : ""}</small></th>`).join("")}</tr></thead>
        <tbody>
          <tr><td><b>Punteggio merito</b></td>${items.map(({ ev }) => `<td><span class="badge ${ev.rankColor}">${ev.rankPoints}/100</span></td>`).join("")}</tr>
          <tr><td><b>Diabete / Fegato</b></td>${items.map(({ ev }) => `<td><span class="dot ${ev.diabetes.color}"></span> ${esc(ev.diabetes.color)} · <span class="dot ${ev.liver.color}"></span> ${esc(ev.liver.color)}</td>`).join("")}</tr>
          <tr><td><b>Prezzo (kg/l)</b></td>${items.map(({ item, ev, validPrice, pricePerKg }) => {
            if (validPrice === null) return `<td>—</td>`;
            const unitVal = pricePerKg ?? validPrice;
            const isBest = minUnitPriceByScore[ev.rankPoints] === unitVal;
            const packTxt = item.packWeight ? ` · conf. ${item.packWeight} g/ml` : "";
            return `<td${isBest ? ` style="background:#ecfdf5;font-weight:600"` : ""}>${pricePerKg ? `<b>${fmtEuro(pricePerKg)}/kg-l</b><br><small class="muted">${fmtEuro(validPrice)}${packTxt}</small>` : `<b>${fmtEuro(validPrice)}</b><small class="muted">${packTxt}</small>`}</td>`;
          }).join("")}</tr>
          <tr><td><b>Carbo / porzione</b></td>${items.map(({ ev }) => `<td>${fmt(ev.pCarbs)}</td>`).join("")}</tr>
          <tr><td><b>Zuccheri / porzione</b></td>${items.map(({ ev }) => `<td>${fmt(ev.pSugars)}</td>`).join("")}</tr>
          <tr><td><b>Fibre / porzione</b></td>${items.map(({ ev }) => `<td>${fmt(ev.pFiber)}</td>`).join("")}</tr>
          <tr><td><b>Saturi / porzione</b></td>${items.map(({ ev }) => `<td>${fmt(ev.pSat)}</td>`).join("")}</tr>
          <tr><td><b>Additivi</b></td>${items.map(({ additivesSummary }) => `<td>${additivesSummary}</td>`).join("")}</tr>
        </tbody>
      </table>
    </div>`;
}

function renderRanking() {
  const list = getArchive().map(item => {
    const prod = hydrateProductState(item.raw, item, item.code);
    return { item, ev: evaluateProduct(prod, item.portion || 100), displayImg: getEffectiveProductImage(prod) || (item.photoRemoved ? "" : (item.img || "")) };
  }).sort((a, b) => b.ev.rankPoints - a.ev.rankPoints);
  const box = $("rankList");
  if (!box) return;
  if (!list.length) { box.innerHTML = `<p class="muted">Salva almeno un prodotto in Archivio per vedere la classifica.</p>`; return; }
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
    box.innerHTML = `<p class="muted">Scansiona o apri prima un prodotto dall'Archivio per vedere le alternative migliori.</p>`;
    return;
  }
  const portion = Math.max(1, Math.min(2000, Number($("portion")?.value) || 100));
  const curEv = evaluateProduct(currentProduct, portion);
  const genre = resolveGenre(currentProduct);
  const subtype = resolveSubtype(currentProduct);
  const code = String(currentProduct?.code || "").trim();

  const betterInArchive = getArchive()
    .filter(item => String(item.code || "").trim() !== code)
    .map(item => {
      const prod = hydrateProductState(item.raw, item, item.code);
      const candObj = { ...prod, genre: item.genre || prod.genre || "", product_name_it: item.name || prod.product_name_it || "", product_name: item.name || prod.product_name || "", brands: item.brand || prod.brands || "" };
      const ev = evaluateProduct(prod, item.portion || 100);
      return { item, ev, itemGenre: resolveGenre(candObj), itemSubtype: resolveSubtype(candObj), prod };
    })
    .filter(c => areProductsComparable(currentProduct, genre, subtype, c.prod, c.itemGenre, c.itemSubtype) && c.ev.rankPoints > curEv.rankPoints)
    .sort((a, b) => b.ev.rankPoints - a.ev.rankPoints);

  const catKey = typeof detectProductCategoryKey === "function" ? detectProductCategoryKey(currentProduct) : "general";
  const curatedAlts = (typeof ITALIAN_SUPERMARKET_ALTERNATIVES !== "undefined"
    ? (ITALIAN_SUPERMARKET_ALTERNATIVES[catKey] || ITALIAN_SUPERMARKET_ALTERNATIVES.general || [])
    : []);

  let html = `<div class="muted" style="margin-bottom:8px">Prodotto attuale: <b>${esc(currentProduct.product_name_it || currentProduct.product_name || "Prodotto")}</b> (${curEv.rankPoints}/100 · ${esc(genre)})</div>`;

  if (betterInArchive.length > 0) {
    html += `<h4 style="margin:8px 0 6px">Migliori già salvati in Archivio (${betterInArchive.length})</h4>`;
    html += betterInArchive.map(c => {
      const storeTxt = c.item.store ? ` · <b>${esc(c.item.store)}</b>` : "";
      const priceTxt = c.item.price ? ` · ${fmtEuro(Number(c.item.price))}` : "";
      return `<div class="archive-item" style="cursor:pointer" data-open-id="${esc(c.item.id)}">
        <div style="flex:1">
          <b>${esc(c.item.name || "Prodotto")}</b>
          <div class="muted">${esc(c.item.brand || "")}${storeTxt}${priceTxt} · Zuccheri ${fmt(c.ev.pSugars)} · Fibre ${fmt(c.ev.pFiber)}</div>
          <span class="badge ${c.ev.rankColor}" style="margin-top:4px"><span class="dot ${c.ev.rankColor}"></span> ${esc(c.ev.rankText)}</span>
        </div>
      </div>`;
    }).join("");
  } else {
    html += `<p class="muted">Nessun prodotto in Archivio con punteggio superiore a <b>${curEv.rankPoints}/100</b> per questo confronto.</p>`;
  }

  if (curatedAlts.length > 0) {
    html += `<h4 style="margin:12px 0 6px">Opzioni consigliate nella categoria (${esc(genre)})</h4>`;
    html += curatedAlts.map((alt, idx) => `<div class="archive-item" style="flex-direction:column;align-items:flex-start"><b>${idx + 1}. ${esc(alt.name)}</b><div class="muted">${esc(alt.benefit)}</div></div>`).join("");
  }

  box.innerHTML = html;
  box.querySelectorAll("[data-open-id]").forEach(el => {
    el.onclick = () => {
      const target = getArchive().find(x => String(x.id) === String(el.dataset.openId));
      if (target) openSavedArchiveEntry(target);
    };
  });
}

function exportArchiveJson() {
  try {
    const items = getArchive();
    const data = { app: "Spesa Consapevole", formatVersion: 1, exportedAt: new Date().toISOString(), products: items };
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "spesa-consapevole-backup.json";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      try {
        a.remove();
        URL.revokeObjectURL(url);
      } catch (e) {}
    }, 15000);
    if ($("archiveMsg")) {
      $("archiveMsg").textContent = `Backup JSON esportato (${items.length} prodotti, ${Math.max(1, Math.round(blob.size / 1024))} KB).`;
    }
  } catch (e) {
    if ($("archiveMsg")) $("archiveMsg").textContent = "Errore durante l'esportazione JSON.";
  }
}

async function importArchiveJson(file) {
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    const incoming = Array.isArray(data.products) ? data.products : (Array.isArray(data) ? data : null);
    if (!incoming) throw new Error("File JSON non valido.");
    if (!confirm(`Importare ${incoming.length} prodotti? I prodotti già presenti con altro codice o negozio non verranno cancellati.`)) return;
    const current = getArchive();
    const map = new Map(current.map(x => [String(x.id), x]));
    for (const item of normalizeArchiveItems(incoming)) {
      map.set(String(item.id), item);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(map.values())));
    if ($("archiveMsg")) $("archiveMsg").textContent = `Importazione completata (${incoming.length} elementi letti).`;
    renderArchive();
  } catch (e) {
    if ($("archiveMsg")) $("archiveMsg").textContent = e.message || "Errore durante l'importazione JSON.";
  } finally {
    if ($("importJsonFile")) $("importJsonFile").value = "";
  }
}

async function startScan(silent = false) {
  if (isStartingScan) return;
  isStartingScan = true;
  const msg = $("scanMsg"), video = $("camera");
  try {
    if (!navigator.mediaDevices?.getUserMedia) { if (msg) msg.textContent = "Fotocamera non disponibile: digita il codice qui sotto."; return; }
    if (!("BarcodeDetector" in window)) { if (msg) msg.textContent = "Scansione automatica non supportata: digita il codice qui sotto."; return; }
    stopScan();
    detector = new BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] });
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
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
    if (msg) msg.textContent = silent ? "Tocca 'Avvia fotocamera' per inquadrare oppure digita il codice." : "Permesso fotocamera negato. Inserisci il codice manualmente.";
    stopScan();
  } finally {
    isStartingScan = false;
  }
}

function stopScan() {
  if (timer) { clearInterval(timer); timer = null; }
  if (stream) { try { stream.getTracks().forEach(t => t.stop()); } catch (e) {} stream = null; }
  if ($("camera")) { try { $("camera").srcObject = null; } catch (e) {} }
  if ($("start")) $("start").disabled = false;
  if ($("stop")) $("stop").disabled = true;
}

bindTabs();
if ($("start")) $("start").onclick = () => startScan(false);
if ($("stop")) $("stop").onclick = stopScan;
if ($("search")) $("search").onclick = () => findProduct($("barcode")?.value.trim() || "");
if ($("barcode")) $("barcode").addEventListener("keydown", e => { if (e.key === "Enter") findProduct($("barcode").value.trim()); });
if ($("portion")) $("portion").addEventListener("input", () => { if (currentProduct) renderProduct(currentProduct); });
if ($("packWeight")) $("packWeight").addEventListener("input", () => { updateUnitPriceNote(); if (currentProduct) renderSameCodeArchiveBanner(currentProduct); });
if ($("priceInput")) $("priceInput").addEventListener("input", () => { updateUnitPriceNote(); if (currentProduct) renderSameCodeArchiveBanner(currentProduct); });
if ($("storeInput")) $("storeInput").addEventListener("input", () => {
  const s = $("storeInput").value.trim();
  if (s) { try { localStorage.setItem(LAST_STORE_KEY, s); } catch (e) {} }
  if (currentProduct) {
    renderSameCodeArchiveBanner(currentProduct);
    renderBetterInArchiveBanner(currentProduct, evaluateProduct(currentProduct, Math.max(1, Number($("portion")?.value) || 100)));
  }
});
if ($("saveProduct")) $("saveProduct").onclick = () => saveCurrentToArchive(false);
if ($("applyIngredientsBtn")) $("applyIngredientsBtn").onclick = () => {
  if (!currentProduct) return;
  const ingVal = $("ingredients")?.value.trim() || "";
  currentProduct.ingredients_text_it = ingVal;
  currentProduct.ingredients_text = ingVal;
  currentProduct._origIngredientsText = ingVal;
  currentProduct._manualEdited = true;
  manualSaveFeedback = "Ingredienti e additivi aggiornati!";
  saveCurrentToArchive(true);
};
if ($("goAlt")) $("goAlt").onclick = () => switchTab("tabAlt");
if ($("clearArchive")) $("clearArchive").onclick = () => {
  if (confirm("Vuoi cancellare tutti i prodotti salvati nell'archivio?")) {
    try { localStorage.removeItem(STORAGE_KEY); LEGACY_STORAGE_KEYS.forEach(k => localStorage.removeItem(k)); } catch (e) {}
    selectedIds.clear();
    renderArchive();
  }
};
if ($("archiveSearch")) $("archiveSearch").addEventListener("input", renderArchive);
if ($("storeFilter")) $("storeFilter").addEventListener("change", renderArchive);
if ($("archiveSortSelect")) {
  $("archiveSortSelect").value = archiveSortMode;
  $("archiveSortSelect").addEventListener("change", e => {
    archiveSortMode = e.target.value === "merit" ? "merit" : "genre";
    renderArchive();
  });
}
if ($("compareBtn")) $("compareBtn").onclick = renderComparison;
if ($("deleteSelectedBtn")) $("deleteSelectedBtn").onclick = () => {
  if (selectedIds.size && confirm(`Eliminare ${selectedIds.size} prodotti selezionati?`)) deleteArchiveItemsByIds(selectedIds);
};
if ($("resetCompareBtn")) $("resetCompareBtn").onclick = () => { selectedIds.clear(); $("compareBox")?.classList.add("hidden"); renderArchive(); };
if ($("exportJsonBtn")) $("exportJsonBtn").onclick = exportArchiveJson;
if ($("importJsonFile")) $("importJsonFile").onchange = e => importArchiveJson(e.target.files?.[0]);

window.addEventListener("load", () => {
  bindTabs();
  try {
    const savedStore = localStorage.getItem(LAST_STORE_KEY) || "";
    if (savedStore && $("storeInput") && !$("storeInput").value) $("storeInput").value = savedStore;
  } catch (e) {}
  try { migrateArchiveIfNeeded(); } catch (e) {}
  startScan(true).catch(() => {});
});
