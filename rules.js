const ADDITIVE_MAP = {
  E100: { name: "Curcumina", risk: "none", label: "Naturale" },
  E101: { name: "Riboflavina", risk: "none", label: "Vitamina B2" },
  E120: { name: "Cocciniglia", risk: "limited", label: "Colorante" },
  E150A: { name: "Caramello semplice", risk: "limited", label: "Moderato" },
  E150C: { name: "Caramello all'ammonio", risk: "high", label: "Da limitare" },
  E150D: { name: "Caramello solfito-ammoniacale", risk: "high", label: "Da limitare" },
  E160A: { name: "Caroteni", risk: "none", label: "Naturale" },
  E162: { name: "Rosso di barbabietola", risk: "none", label: "Naturale" },
  E200: { name: "Acido sorbico", risk: "limited", label: "Conservante" },
  E202: { name: "Sorbato di potassio", risk: "limited", label: "Conservante" },
  E211: { name: "Benzoato di sodio", risk: "high", label: "Da limitare" },
  E220: { name: "Anidride solforosa", risk: "limited", label: "Conservante" },
  E250: { name: "Nitrito di sodio", risk: "high", label: "Da limitare" },
  E251: { name: "Nitrato di sodio", risk: "high", label: "Da limitare" },
  E252: { name: "Nitrato di potassio", risk: "high", label: "Da limitare" },
  E262: { name: "Acetati di sodio", risk: "none", label: "Conservante" },
  E270: { name: "Acido lattico", risk: "none", label: "Acidificante" },
  E300: { name: "Acido ascorbico (vitamina C)", risk: "none", label: "Antiossidante" },
  E301: { name: "Ascorbato di sodio", risk: "none", label: "Antiossidante" },
  E306: { name: "Tocoferoli (vitamina E)", risk: "none", label: "Antiossidante" },
  E322: { name: "Lecitine", risk: "limited", label: "Emulsionante" },
  E330: { name: "Acido citrico", risk: "none", label: "Correttore acidità" },
  E331: { name: "Citrati di sodio", risk: "none", label: "Regolatore acidità" },
  E339: { name: "Fosfati di sodio", risk: "high", label: "Fosfati" },
  E341: { name: "Fosfati di calcio", risk: "limited", label: "Regolatore" },
  E406: { name: "Agar-agar", risk: "none", label: "Fibra naturale" },
  E407: { name: "Carragenina", risk: "limited", label: "Addensante" },
  E410: { name: "Farina di semi di carrube", risk: "none", label: "Fibra addensante" },
  E412: { name: "Farina di semi di guar", risk: "none", label: "Fibra addensante" },
  E415: { name: "Gomma di xantano", risk: "limited", label: "Addensante" },
  E440: { name: "Pectine", risk: "none", label: "Fibra naturale" },
  E450: { name: "Difosfati", risk: "high", label: "Fosfati" },
  E451: { name: "Trifosfati", risk: "high", label: "Fosfati" },
  E452: { name: "Polifosfati", risk: "high", label: "Fosfati" },
  E460: { name: "Cellulosa", risk: "none", label: "Fibra" },
  E466: { name: "Carbossimetilcellulosa", risk: "limited", label: "Addensante" },
  E471: { name: "Mono- e digliceridi degli acidi grassi", risk: "limited", label: "Emulsionante" },
  E472E: { name: "Esteri di mono- e digliceridi", risk: "limited", label: "Emulsionante" },
  E500: { name: "Carbonati di sodio", risk: "none", label: "Lievito/regolatore" },
  E503: { name: "Carbonati di ammonio", risk: "none", label: "Lievito" },
  E621: { name: "Glutammato monosodico", risk: "limited", label: "Esaltatore sapidità" },
  E950: { name: "Acesulfame K", risk: "limited", label: "Edulcorante" },
  E951: { name: "Aspartame", risk: "limited", label: "Edulcorante" },
  E954: { name: "Saccarina", risk: "limited", label: "Edulcorante" },
  E955: { name: "Sucralosio", risk: "limited", label: "Edulcorante" },
  E960: { name: "Glicosidi steviolici", risk: "limited", label: "Edulcorante" }
};

const ITALIAN_SUPERMARKET_ALTERNATIVES = {
  yogurt_dairy: [
    { name: "Yogurt greco bianco 0% o 2% senza zuccheri aggiunti (es. Total Fage, Milbona, linea supermercato)", benefit: "Alto contenuto proteico e zuccheri naturalmente bassi (~3–4 g/100 g), ottimo su glicemia e sazietà." },
    { name: "Yogurt bianco naturale o kefir bianco senza zuccheri", benefit: "Senza aromi o zuccheri aggiunti; puoi aggiungere cannella o caffè/cacao amaro a casa." },
    { name: "Fiocchi di latte magri o ricotta vaccina fresca", benefit: "Alternativa proteica a basso impatto glicemico per colazione o spuntino." }
  ],
  cereals_bakery: [
    { name: "Pane di segale integrale a fette sottili (es. Pema) o pane 100% integrale", benefit: "Più fibre e maggiore sazietà rispetto a pane bianco o prodotti da forno zuccherati." },
    { name: "Fiocchi d'avena integrali al naturale", benefit: "I beta-glucani aiutano a moderare la risposta glicemica e il colesterolo LDL." },
    { name: "Pasta 100% integrale o pasta di legumi (lenticchie rosse o ceci)", benefit: "Maggiore quota di fibre e proteine per ridurre il picco glicemico." }
  ],
  sweets_snacks: [
    { name: "Cioccolato fondente extra 85%–90%", benefit: "Pochi zuccheri semplici e polifenoli al posto di merendine o biscotti." },
    { name: "Frutta secca al naturale non salata (mandorle, noci)", benefit: "Grassi insaturi e fibre senza zuccheri aggiunti." }
  ],
  general: [
    { name: "Versione integrale o senza zuccheri aggiunti della stessa categoria", benefit: "Riduce zuccheri liberi e carico glicemico." },
    { name: "Alimento semplice con lista ingredienti essenziale", benefit: "Evita lavorazioni superflue e zuccheri nascosti." }
  ]
};

function classifyAdditive(tag) {
  const clean = String(tag || "").replace(/^en:/i, "").trim().toUpperCase();
  if (ADDITIVE_MAP[clean]) {
    return { code: clean, ...ADDITIVE_MAP[clean] };
  }
  if (/^E(450|451|452|339|250|251|252|211|150C|150D)$/.test(clean)) {
    return { code: clean, name: "Additivo da valutare", risk: "high", label: "Da limitare" };
  }
  return { code: clean || "ADD", name: "Additivo alimentare", risk: "limited", label: "Da valutare" };
}

function countHighRiskAdditives(p, ingText = "") {
  const foundCodes = new Set();
  if (Array.isArray(p?.additives_tags)) {
    for (const tag of p.additives_tags) {
      const info = classifyAdditive(tag);
      if (info.risk === "high" && info.code && info.code !== "ADD") {
        foundCodes.add(info.code);
      }
    }
  }
  const hay = `${p?.ingredients_text_it || ""} ${p?.ingredients_text || ""} ${ingText || ""}`.toUpperCase();
  const codeMatches = hay.match(/\bE\s*[-–]?\s*(150C|150D|211|250|251|252|339|450|451|452)\b/g) || [];
  for (const raw of codeMatches) {
    foundCodes.add(raw.replace(/[^A-Z0-9]/g, ""));
  }
  if (/\b(NITRITO DI SODIO|NITRATO DI POTASSIO|NITRATO DI SODIO|BENZOATO DI SODIO|CARAMELLO ALL'AMMONIO|CARAMELLO SOLFITO-AMMONIACALE|DIFOSFATI|TRIFOSFATI|POLIFOSFATI)\b/.test(hay)) {
    foundCodes.add("NOME_HIGH");
  }
  return foundCodes.size;
}

function detectProductGenre(p) {
  if (!p) return "Altro";
  const title = `${p.product_name_it || ""} ${p.product_name || ""}`.toLowerCase();
  const brand = String(p.brands || "").toLowerCase();
  const cats = Array.isArray(p.categories_tags)
    ? p.categories_tags.join(" ").toLowerCase().replace(/[_-]+/g, " ")
    : "";
  const hay = `${title} ${brand} ${cats}`;
  if (/\b(polpa(\s+finissima)?(\s+di\s+pomodoro)?|concentrato(\s+di\s+pomodoro)?|passata(\s+di\s+pomodoro)?|pomodori\s+pelati|pelati|sugh\w*\s+pront\w*|sugo|pesto|agrodolce|cetriol\w*\s+in\s+agrodolce|in\s+aceto(\s+di\s+vino)?|cipollin\w*\s+in\s+aceto|sottacet\w*|melanzan\w*(\s+con\s+peperon\w*)?|oliv\w*(\s+denocciolat\w*|\s+verd\w*|\s+ner\w*)?|carciof\w*|peperon\w*(\s+in\s+vaso|\s+grigliat\w*)?|piatto\s+pronto|piatti\s+pronti|minestron\w*\s+pront\w*|rag[uù]|conserv\w*)\b/i.test(hay)) {
    return "Conserve e Piatti pronti";
  }
  if (/\b(pan\s+grattato|pangrattato|semola|ditalon\w*|conchigl\w*|tortell\w*|raviol\w*|cappellett\w*|agnolott\w*|trofie|orecchiett\w*|bucatini|linguine|tagliolin\w*|pappardell\w*|caserecc\w*|gramigna|stelline|risoni|pasta|spaghett\w*|penn\w*|fusill\w*|rigaton\w*|maccheron\w*|tagliatell\w*|farfall\w*|sedan\w*|mezze\s*maniche|paccher\w*|tortiglion\w*|gnocch\w*|lasagn\w*|rana|riso|basmati|venere|pane|farina|segale|avena|farro|orzo|cracker|grissin\w*|fette\s+biscottate|piadina|focaccia)\b/i.test(hay)) {
    return "Pasta, pane e derivati";
  }
  if (/\b(ardea|saumon|fume|novege|vongol\w*|cozz\w*|gamber\w*|calamar\w*|polpo\b|polpi\b|seppi\w*|tonno|sgombro|sardin\w*|alici|acciugh\w*|orata|branzino|salmon\w*|merluzzo|nasello|pesce|ittic)\b/i.test(hay)) {
    return "Pesce e prodotti ittici";
  }
  if (/\b(olio(\s+extra\s*vergine|\s+extravergine|\s+d'oliva|\s+di\s+oliva|\s+di\s+semi|\s+evo)?|extra\s*vergine\s+di\s+oliva|extravergine\s+di\s+oliva|aceto(\s+balsamico|\s+di\s+mele|\s+di\s+vino)?|senape|maionese|salsa\s+di\s+soia|spezie|cannella|curcuma|origano|rosmarino|peperoncino|sale)\b/i.test(hay)) {
    return "Condimenti, Oli e Spezie";
  }
  if (/\b(orzo\s+solubile|caff[eè]\s+solubile|barbera|dolcetto|nebbiolo|chianti|prosecco|spumante|merlot|cabernet|syrah|lambrusco|vino|wines|birra|ichnusa|inchusa|moretti|peroni|dreher|heineken|beer|acqua\s+tonica|tonica|aranciata|coca\s*cola|cola|t[eè]|the\s+verde|green\s+tea|infuso|tisana|caff[eè]|espresso|acqua|succo|nettare|spremuta|bibita|bevanda)\b/i.test(hay)) {
    return "Bevande";
  }
  if (/\b(confettur\w*|marmellat\w*|muesli|müsli|vitalis|traube|granola|quaker|cioccolat\w*|fondente|cacao|corn\s*flakes|fiocchi\s+di\s+mais|cereali(\s+colazione|\s+da\s+colazione)?|biscott\w*|merend\w*|brioche|cornetto|torta|dolc\w*|gelat\w*|snack|barretta)\b/i.test(hay)) {
    return "Dolci, Snack e Colazione";
  }
  if (/\b(latte\s+vegetale|bevanda\s+vegetale|bevanda\s+di\s+(soia|avena|mandorla|riso|cocco)|yomo|skyr|yogurt|yaourt|kefir|latte|formagg\w*|grana|parmigiano|certosa|stracchino|crescenza|mozzarella|gorgonzola|taleggio|robiola|mascarpone|fiocchi\s+di\s+latte|uov\w*)\b/i.test(hay)) {
    return "Latticini, Formaggi e uova";
  }
  if (/\b(poker\s+di\s+funghi|fungh\w*|minestron\w*|frutti\s+di\s+bosco|mirtill\w*|lampon\w*|more|fragol\w*|clementin\w*|mandarin\w*|aranc\w*|limon\w*|per\w*|mel\w*|banan\w*|uv\w*|kiwi|pesch\w*|verdura|frutta|finocchi\w*|zucchin\w*|broccol\w*|cavolfior\w*|carot\w*|pomodor\w*|insalat\w*|spinac\w*|patat\w*)\b/i.test(hay)) {
    return "Frutta e Verdura";
  }
  if (/\b(ceci|lenticchi\w*|fagiol\w*|cannellin\w*|borlott\w*|pisell\w*|fave|soia|legum\w*)\b/i.test(hay)) {
    return "Legumi";
  }
  if (/\b(pollo|tacchino|manzo|vitello|maiale|prosciutto|bresaola|salame|mortadella|wurstel|speck|carne|salum\w*)\b/i.test(hay)) {
    return "Carne e Salumi";
  }
  if (/\b(mandorl\w*|noc\w*|nocciole|pistacchi|anacard\w*|arachid\w*|semi\s+di\s+(chia|lino|zucca|girasole)|frutta\s+secca)\b/i.test(hay)) {
    return "Frutta secca";
  }
  return "Altro";
}

function getSubGenreRank(genre, p) {
  const hay = `${p?.product_name_it || ""} ${p?.product_name || ""} ${p?.brands || ""}`.toLowerCase();
  if (genre === "Pasta, pane e derivati") {
    if (/\b(rana|tortellin\w*|raviol\w*|cappellett\w*|agnolott\w*|pasta\s+(fresca|surgelata|ripiena)|surgelat\w*)\b/i.test(hay)) return 2;
    if (/\b(ditalon\w*|conchigl\w*|trofie|orecchiett\w*|bucatini|linguine|tagliolin\w*|pappardell\w*|caserecc\w*|gramigna|stelline|risoni|pasta|spaghett\w*|penn\w*|fusill\w*|rigaton\w*|maccheron\w*|tagliatell\w*|farfall\w*|sedan\w*|mezze\s*maniche|paccher\w*|tortiglion\w*|gnocch\w*|lasagn\w*)\b/i.test(hay)) return 1;
    if (/\b(riso|basmati|venere)\b/i.test(hay)) return 3;
    if (/\b(pan\s+grattato|pangrattato|pane|piadina|focaccia)\b/i.test(hay)) return 4;
    if (/\b(semola|farina|segale|avena|farro|orzo)\b/i.test(hay)) return 5;
    return 6;
  }
  if (genre === "Latticini, Formaggi e uova") {
    if (/\b(latte\s+vegetale|bevanda\s+vegetale|bevanda\s+di\s+(soia|avena|mandorla|riso|cocco))\b/i.test(hay)) return 2;
    if (/\b(latte)\b/i.test(hay)) return 1;
    if (/\b(uov\w*)\b/i.test(hay)) return 3;
    if (/\b(certosa)\b/i.test(hay)) return 5;
    if (/\b(stracchino)\b/i.test(hay)) return 6;
    if (/\b(crescenza)\b/i.test(hay)) return 7;
    if (/\b(mozzarella)\b/i.test(hay)) return 8;
    if (/\b(formagg\w*|grana|parmigiano|gorgonzola|taleggio|robiola|mascarpone|fiocchi\s+di\s+latte)\b/i.test(hay)) return 4;
    if (/\b(yogurt|yaourt|yomo|skyr)\b/i.test(hay)) return 9;
    if (/\b(kefir)\b/i.test(hay)) return 10;
    return 11;
  }
  if (genre === "Bevande") {
    if (/\b(barbera|dolcetto|nebbiolo|chianti|prosecco|spumante|merlot|cabernet|syrah|lambrusco|vino|wines)\b/i.test(hay)) return 1;
    if (/\b(birra|ichnusa|inchusa|moretti|peroni|dreher|heineken|beer)\b/i.test(hay)) return 2;
    if (/\b(acqua\s+tonica|tonica)\b/i.test(hay)) return 4;
    if (/\b(acqua)\b/i.test(hay)) return 3;
    if (/\b(aranciata)\b/i.test(hay)) return 5;
    if (/\b(coca\s*cola|cola)\b/i.test(hay)) return 6;
    if (/\b(succo|nettare|spremuta)\b/i.test(hay)) return 7;
    if (/\b(t[eè]|the\s+verde|green\s+tea)\b/i.test(hay)) return 8;
    if (/\b(infuso|tisana)\b/i.test(hay)) return 9;
    return 10;
  }
  if (genre === "Conserve e Piatti pronti") {
    if (/\b(passata(\s+di\s+pomodoro)?|pomodori\s+pelati|pelati)\b/i.test(hay)) return 1;
    if (/\b(polpa(\s+finissima)?(\s+di\s+pomodoro)?)\b/i.test(hay)) return 2;
    if (/\b(concentrato(\s+di\s+pomodoro)?)\b/i.test(hay)) return 3;
    if (/\b(sugh\w*\s+pront\w*|sugo|rag[uù]|piatto\s+pronto|piatti\s+pronti|minestron\w*\s+pront\w*)\b/i.test(hay)) return 4;
    if (/\b(pesto)\b/i.test(hay)) return 5;
    if (/\b(agrodolce|cetriol\w*\s+in\s+agrodolce)\b/i.test(hay)) return 6;
    if (/\b(in\s+aceto(\s+di\s+vino)?|cipollin\w*\s+in\s+aceto|sottacet\w*)\b/i.test(hay)) return 7;
    if (/\b(melanzan\w*(\s+con\s+peperon\w*)?|carciof\w*|peperon\w*(\s+in\s+vaso|\s+grigliat\w*)?)\b/i.test(hay)) return 8;
    if (/\b(oliv\w*(\s+denocciolat\w*|\s+verd\w*|\s+ner\w*)?)\b/i.test(hay)) return 9;
    return 10;
  }
  return 50;
}

function detectProductCategoryKey(p) {
  const genre = detectProductGenre(p);
  if (genre === "Latticini, Formaggi e uova") return "yogurt_dairy";
  if (genre === "Pasta, pane e derivati") return "cereals_bakery";
  if (genre === "Dolci, Snack e Colazione") return "sweets_snacks";
  return "general";
}

// Bonus alimento semplice SOLO se l'elenco ingredienti è presente, corto e senza additivi
function isSimpleOrWholeFood(p, ingText, carbs, sugars, sat) {
  const txt = String(ingText || "").trim();
  if (!txt) return false;
  const addCount = Array.isArray(p?.additives_tags) ? p.additives_tags.length : 0;
  const parts = txt.split(/[,;]/).map(s => s.trim()).filter(Boolean);
  if (addCount === 0 && parts.length > 0 && parts.length <= 3 && (sugars === null || sugars <= 6) && (sat === null || sat <= 4)) {
    return true;
  }
  return false;
}

function analyzeIngredientRedFlags(p, ev) {
  const flags = [];
  const ing = `${p?.ingredients_text_it || ""} ${p?.ingredients_text || ""}`.toLowerCase();
  if (/\b(sciroppo di glucosio|sciroppo di fruttosio|glucosio-fruttosio|destrosio|maltodestrine|zucchero invertito)\b/.test(ing)) {
    flags.push({
      level: "red",
      title: "Zuccheri raffinati / sciroppi in etichetta",
      detail: "Favoriscono picchi glicemici rapidi e sovraccarico epatico se consumati in quantità."
    });
  }
  if (/\b(olio di palma|grassi idrogenati|grassi parzialmente idrogenati)\b/.test(ing)) {
    flags.push({
      level: "orange",
      title: "Grassi da verificare (palma / idrogenati)",
      detail: "Controlla la quota di grassi saturi sulla porzione e sul totale giornaliero."
    });
  }
  if (/\b(aspartame|acesulfame|sucralosio|saccarina)\b/.test(ing) || (ev.additives || []).some(a => /E950|E951|E955|E954/.test(a.code))) {
    flags.push({
      level: "orange",
      title: "Presenza di edulcoranti",
      detail: "Riducono gli zuccheri diretti, ma restano prodotti trasformati da usare con criterio."
    });
  }
  if (ev.pSugars !== null && ev.pSugars > 10) {
    flags.push({
      level: "red",
      title: `Zuccheri elevati nella porzione (${ev.pSugars.toFixed(1).replace(".", ",")} g)`,
      detail: "Una porzione così apporta una quota significativa di zuccheri semplici."
    });
  }
  return flags;
}

// Base 65/100 con tetto massimo coerente con i semafori Diabete/Fegato
function computeMeritScore(m) {
  let score = 65;
  const reasons = [];
  if (m.pSugars !== null) {
    if (m.pSugars > 12) {
      score -= 24;
      reasons.push("Zuccheri > 12 g (-24)");
    } else if (m.pSugars > 7) {
      score -= 13;
      reasons.push("Zuccheri > 7 g (-13)");
    } else if (m.pSugars <= 3) {
      score += 10;
      reasons.push("Zuccheri ≤ 3 g (+10)");
    }
  }
  if (m.pCarbs !== null) {
    if (m.pCarbs > 25) {
      score -= 16;
      reasons.push("Carboidrati > 25 g (-16)");
    } else if (m.pCarbs > 14) {
      score -= 8;
      reasons.push("Carboidrati > 14 g (-8)");
    }
  }
  if (m.pFiber !== null && m.pFiber >= 3) {
    score += 8;
    reasons.push("Fibre ≥ 3 g (+8)");
  }
  if (m.pSat !== null) {
    if (m.pSat > 4) {
      score -= 16;
      reasons.push("Saturi > 4 g (-16)");
    } else if (m.pSat > 2) {
      score -= 7;
      reasons.push("Saturi > 2 g (-7)");
    } else if (m.pSat <= 1) {
      score += 6;
      reasons.push("Saturi ≤ 1 g (+6)");
    }
  }
  if (m.pSalt !== null && m.pSalt > 1) {
    score -= 8;
    reasons.push("Sale > 1 g (-8)");
  }
  const highRiskCount = typeof m.highRiskAdd === "number"
    ? m.highRiskAdd
    : countHighRiskAdditives(m.product, m.ingText);
  if (highRiskCount > 0) {
    const pen = 18 * highRiskCount;
    score -= pen;
    reasons.push(`Additivi alto rischio (${highRiskCount}) (-${pen})`);
  }
  if (m.hasKnownAlcohol) {
    score -= 35;
    reasons.push("Alcol (-35)");
  }
  if (m.isSimpleFood) {
    score += 8;
    reasons.push("Alimento semplice verificato (+8)");
  }

  // Tetto massimo se un semaforo è rosso o se ci sono criticità forti
  let finalScore = Math.max(0, Math.min(100, Math.round(score)));
  const hasRed = m.diabetesColor === "red" || m.liverColor === "red" || highRiskCount > 0 || m.hasKnownAlcohol;
  const hasOrange = m.diabetesColor === "orange" || m.liverColor === "orange";
  if (hasRed && finalScore > 44) {
    finalScore = 44;
    reasons.push("Tetto 44/100 per semaforo rosso o additivi/alcol");
  } else if (!hasRed && hasOrange && finalScore > 69) {
    finalScore = 69;
    reasons.push("Tetto 69/100 per fascia attenzione");
  }

  return { score: finalScore, reasons };
}

function buildPortionAndTherapyAdvice(p, ev, portion) {
  const sugarLimit = 25;
  const sugarSentence = ev.pSugars !== null
    ? `Una porzione da ${portion} g/ml apporta <b>${ev.pSugars.toLocaleString("it-IT", { maximumFractionDigits: 1 })} g</b> di zuccheri (circa il <b>${Math.round((ev.pSugars / sugarLimit) * 100)}%</b> di un riferimento indicativo di ${sugarLimit} g/giorno).`
    : `Controlla i grammi di zuccheri sull'etichetta fisica per la porzione da ${portion} g/ml.`;
  let suggested = portion;
  if (ev.pSugars !== null && ev.pSugars > 8 && portion > 50) {
    suggested = Math.max(30, Math.round((portion * 6) / ev.pSugars / 10) * 10);
  } else if (ev.pCarbs !== null && ev.pCarbs > 20 && portion > 60) {
    suggested = Math.max(40, Math.round((portion * 15) / ev.pCarbs / 10) * 10);
  }
  const portionSentence = suggested < portion
    ? `Per moderare il carico glicemico, valuta una porzione indicativa intorno a <b>${suggested} g/ml</b> (invece di ${portion} g/ml) e verifica come risponde la glicemia.`
    : `La porzione impostata (<b>${portion} g/ml</b>) è già contenuta: abbinala sempre al resto del pasto con criterio.`;
  const therapyNote = "Nota pratica: privilegia fibre, proteine e olio extravergine d'oliva a crudo, riducendo zuccheri liberi e grassi saturi; confronta sempre con il medico eventuali variazioni nella dieta o nella terapia.";
  return { sugarSentence, portionSentence, therapyNote };
}

function buildTailoredProductPlan(p, ev, portion) {
  const title = p.product_name_it || p.product_name || "questo prodotto";
  const bestTiming = ev.diabetes.color === "red"
    ? "Preferibilmente a colazione o a pranzo (non a tarda sera), preceduto da verdure ricche di fibre."
    : "Adatto a colazione, spuntino o fine pasto, inserendolo dentro un pasto bilanciato.";
  const pairingSteps = [
    "Aggiungi una quota di fibre (verdure, semi o frutta a porzione controllata) o una fonte proteica per rallentare l'assorbimento.",
    "Evita di sommare altri dolci, bevande zuccherate o eccessi di grassi saturi nello stesso pasto."
  ];
  const recipe = {
    title: `Idea rapida con "${title}"`,
    steps: `Usa "${title}" nella porzione scelta (${portion} g/ml) insieme a yogurt bianco/greco naturale, frutta secca al naturale o verdure fresche senza zuccheri aggiunti.`
  };
  return { bestTiming, pairingSteps, recipe };
}
