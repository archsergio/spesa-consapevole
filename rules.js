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
  E282: { name: "Propionato di calcio", risk: "limited", label: "Conservante pane" },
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
  E481: { name: "Stearoil-2-lattilato di sodio", risk: "limited", label: "Emulsionante" },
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
  bread_meal: [
    { name: "Pane di segale integrale a fette sottili (es. Pema) o pane 100% integrale", benefit: "Più fibre e maggiore sazietà rispetto al pane bianco o raffinato nei pasti." },
    { name: "Pane ai cereali con semi (lino, girasole, zucca) a porzione controllata", benefit: "Fibre e grassi insaturi utili per moderare la risposta glicemica." },
    { name: "Pane integrale a lievitazione naturale o pasta madre con ingredienti essenziali", benefit: "Buon profilo di fibre senza zuccheri aggiunti superflui." }
  ],
  breadcrumbs_coating: [
    { name: "Pangrattato integrale o di farro/segale (solo per panature/gratinature)", benefit: "Mantiene la funzione di panatura/gratinatura con maggiore quota di fibre." },
    { name: "Fiocchi d'avena tritati o semi oleosi tritati per gratinature", benefit: "Alternativa per impanature/croste: non sostituisce una fetta di pane a tavola." }
  ],
  fruit_berries: [
    { name: "Frutti di bosco freschi o surgelati al naturale senza zuccheri aggiunti (mirtilli, lamponi, more, fragole)", benefit: "Buon apporto di fibre e polifenoli con carico glicemico più contenuto rispetto a molta frutta dolce." },
    { name: "Mele o pere con la buccia (ben lavate) a porzione misurata", benefit: "Fibre solubili e insolubili utili per il controllo glicemico." }
  ],
  vegetables_mushrooms: [
    { name: "Verdure fresche o surgelate al naturale (finocchi, broccoli, zucchine, spinaci, carciofi)", benefit: "Poche calorie e fibre che aiutano a contenere la risposta glicemica del pasto." },
    { name: "Funghi freschi o surgelati al naturale (champignon, pleurotus, misto funghi senza sughi)", benefit: "Contorno leggero a basso impatto glicemico per piatti salati." }
  ],
  yogurt_dairy: [
    { name: "Yogurt greco bianco 0% o 2% senza zuccheri aggiunti (es. Total Fage, Milbona, linea supermercato)", benefit: "Alto contenuto proteico e zuccheri naturalmente bassi (~3–4 g/100 g), ottimo su glicemia e sazietà." },
    { name: "Yogurt bianco naturale o kefir bianco senza zuccheri", benefit: "Senza aromi o zuccheri aggiunti; puoi aggiungere cannella o caffè/cacao amaro a casa." },
    { name: "Fiocchi di latte magri o ricotta vaccina fresca", benefit: "Alternativa proteica a basso impatto glicemico per colazione o spuntino." }
  ],
  cereals_bakery: [
    { name: "Pasta 100% integrale o pasta di legumi (lenticchie rosse o ceci)", benefit: "Maggiore quota di fibre e proteine per ridurre il picco glicemico." },
    { name: "Riso Basmati o Venere o fiocchi d'avena integrali", benefit: "Cereali con buona quota di fibre e porzione misurata." }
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

// Sottotipo specifico per evitare confronti/alternative tra generi/usi incompatibili
function detectProductSubtype(p) {
  if (!p) return "generic";
  const title = `${p.product_name_it || ""} ${p.product_name || ""}`.toLowerCase();
  const cats = Array.isArray(p.categories_tags) ? p.categories_tags.join(" ").toLowerCase().replace(/[_-]+/g, " ") : "";
  const hay = `${title} ${cats}`;

  if (/\b(pan\s*grattat\w*|pangrattat\w*|mollica\s+di\s+pane|panatura)\b/i.test(hay)) {
    return "breadcrumbs";
  }
  if (/\b(pane|pagnotta|segale|filoncino|baguette|ciabatta|tramezzin\w*|pancarr[eè]|piadina|focaccia)\b/i.test(hay)) {
    return "bread";
  }
  if (/\b(frutti\s+di\s+bosco|mirtill\w*|lampon\w*|more|fragol\w*|ribes|clementin\w*|mandarin\w*|aranc\w*|limon\w*|per\w*|mel\w*|banan\w*|uv\w*|kiwi|pesch\w*|albicocc\w*|cilieg\w*|frutta)\b/i.test(hay)) {
    return "fruit";
  }
  if (/\b(fungh\w*|poker\s+di\s+funghi|finocchi\w*|zucchin\w*|broccol\w*|cavolfior\w*|carot\w*|pomodor\w*|insalat\w*|spinac\w*|patat\w*|melanzan\w*|carciof\w*|peperon\w*|verdura|ortagg\w*)\b/i.test(hay)) {
    return "vegetable";
  }
  return "generic";
}

function detectProductGenre(p) {
  if (!p) return "Altro";
  const title = `${p.product_name_it || ""} ${p.product_name || ""}`.toLowerCase();
  const brand = String(p.brands || "").toLowerCase();
  const cats = Array.isArray(p.categories_tags)
    ? p.categories_tags.join(" ").toLowerCase().replace(/[_-]+/g, " ")
    : String(p.categories_tags || "").toLowerCase().replace(/[_-]+/g, " ");
  const ing = `${p.ingredients_text_it || ""} ${p.ingredients_text || ""}`.toLowerCase();
  const hay = `${title} ${brand} ${cats}`;

  if (/\b(polpa(\s+finissima)?(\s+di\s+pomodoro)?|concentrato(\s+di\s+pomodoro)?|passata(\s+di\s+pomodoro)?|pomodori\s+pelati|pelati|sugh\w*\s+pront\w*|sugo|pesto|agrodolce|cetriol\w*\s+in\s+agrodolce|in\s+aceto(\s+di\s+vino)?|cipollin\w*\s+in\s+aceto|sottacet\w*|melanzan\w*(\s+con\s+peperon\w*)?|oliv\w*(\s+denocciolat\w*|\s+verd\w*|\s+ner\w*)?|carciof\w*|peperon\w*(\s+in\s+vaso|\s+grigliat\w*)?|piatto\s+pronto|piatti\s+pronti|minestron\w*\s+pront\w*|rag[uù]|conserv\w*|zuppa|vellutat\w*|antipast\w*|giardinier\w*|caponat\w*|sott['’]olio)\b/i.test(hay)) {
    return "Conserve e Piatti pronti";
  }
  if (/\b(avena\s+biologic\w*|latte\s+(di\s+|all['\u2019]\s*|alla\s+)?(avena|soia|mandorla|riso|cocco|vegetale)|bevanda\s+(di\s+|all['\u2019]\s*|alla\s+)?(avena|soia|mandorla|riso|cocco|vegetale))\b/i.test(hay)) {
    return "Latticini, Formaggi e uova";
  }
  if (/\b(t[eè]\s*(verde|nero|bianco|rosso|freddo|limone|pesca)?|the\s+verde|green\s+tea|infuso|tisana|camomilla)\b/i.test(hay)) {
    return "Bevande";
  }
  if (/\b(ginseng|caff[eè]\s*e\s*ginseng|ginseng\s*e\s*caff[eè]|preparato\s+solubile|cff[eè])\b/i.test(hay)) {
    return "Bevande";
  }
  if (/\b(orzo\s+solubile|caff[eè]\s+d['\u2019]orzo|orzo\s+in\s+polvere|cicoria\s+solubile|caff[eè]\s+solubile|cappuccino\s+solubile|bevanda\s+solubile)\b/i.test(hay)) {
    return "Bevande";
  }
  if (/\b(pan\s+grattat\w*|pangrattat\w*|semola|ditalon\w*|conchigl\w*|tortell\w*|raviol\w*|cappellett\w*|agnolott\w*|trofie|orecchiett\w*|bucatini|linguine|tagliolin\w*|pappardell\w*|caserecc\w*|gramigna|stelline|risoni|pasta|spaghett\w*|penn\w*|fusill\w*|rigaton\w*|maccheron\w*|tagliatell\w*|farfall\w*|sedan\w*|mezze\s*maniche|paccher\w*|tortiglion\w*|gnocch\w*|lasagn\w*|rana|riso|basmati|venere|pane|pagnotta|farina|segale|avena|farro|orzo|cracker|grissin\w*|fette\s+biscottate|piadina|focaccia|pancarr[eè]|pan\s*bauletto|bauletto|tramezzin\w*|frisell\w*|tarall\w*|gallette)\b/i.test(hay)) {
    return "Pasta, pane e derivati";
  }
  if (/\b(ardea|saumon|fume|novege|vongol\w*|cozz\w*|gamber\w*|calamar\w*|polpo\b|polpi\b|seppi\w*|tonno|sgombro|sardin\w*|alici|acciugh\w*|orata|branzino|salmon\w*|merluzzo|nasello|pesce|ittic\w*|platess\w*|acciuga|trota|cozze|vongole|polpo|seppie|mazzancoll\w*|surimi)\b/i.test(hay)) {
    return "Pesce e prodotti ittici";
  }
  if (/\b(olio(\s+extra\s*vergine|\s+extravergine|\s+d'oliva|\s+di\s+oliva|\s+di\s+semi|\s+evo)?|extra\s*vergine\s+di\s+oliva|extravergine\s+di\s+oliva|aceto(\s+balsamico|\s+di\s+mele|\s+di\s+vino)?|senape|maionese|salsa\s+di\s+soia|spezie|cannella|curcuma|origano|rosmarino|peperoncino|sale|brodo|dado|dadi|pepe|paprika|zafferano|ketchup)\b/i.test(hay)) {
    return "Condimenti, Oli e Spezie";
  }
  if (/\b(latte\s+(di\s+)?(avena|soia|mandorla|riso|cocco|vegetale)|bevanda\s+vegetale|bevanda\s+(di\s+|alla\s+|all['\u2019]\s*)(soia|avena|mandorla|riso|cocco))\b/i.test(hay)) {
    return "Latticini, Formaggi e uova";
  }
  if (/\b(orzo\s+solubile|caff[eè]\s+solubile|barbera|dolcetto|nebbiolo|chianti|prosecco|spumante|merlot|cabernet|syrah|lambrusco|vino|wines|birra|ichnusa|inchusa|moretti|peroni|dreher|heineken|beer|acqua\s+tonica|tonica|aranciata|coca\s*cola|cola|t[eè]|the\s+verde|green\s+tea|infuso|tisana|caff[eè]|espresso|acqua|succo|nettare|spremuta|bibita|bevanda)\b/i.test(hay)) {
    return "Bevande";
  }
  if (/\b(confettur\w*|marmellat\w*|muesli|müsli|vitalis|traube|granola|quaker|cioccolat\w*|fondente|cacao|corn\s*flakes|fiocchi\s+di\s+mais|cereali(\s+colazione|\s+da\s+colazione)?|biscott\w*|merend\w*|brioche|cornetto|torta|dolc\w*|gelat\w*|snack|barretta|croissant|wafer|frollin\w*|pandoro|panettone|budino|crema\s+spalmabile)\b/i.test(hay)) {
    return "Dolci, Snack e Colazione";
  }
  if (/\b(latte\s+vegetale|bevanda\s+vegetale|bevanda\s+di\s+(soia|avena|mandorla|riso|cocco)|yomo|skyr|yogurt|yaourt|kefir|latte|formagg\w*|grana|parmigiano|certosa|stracchino|crescenza|mozzarella|gorgonzola|taleggio|robiola|mascarpone|fiocchi\s+di\s+latte|uov\w*|burro|panna|ricotta|pecorino|provola|scamorza|fontina|asiago|caciotta)\b/i.test(hay)) {
    return "Latticini, Formaggi e uova";
  }
  if (/\b(poker\s+di\s+funghi|fungh\w*|minestron\w*|frutti\s+di\s+bosco|mirtill\w*|lampon\w*|more|fragol\w*|clementin\w*|mandarin\w*|aranc\w*|limon\w*|per\w*|mel\w*|banan\w*|uv\w*|kiwi|pesch\w*|verdura|frutta|finocchi\w*|zucchin\w*|broccol\w*|cavolfior\w*|carot\w*|pomodor\w*|insalat\w*|spinac\w*|patat\w*|melanzan\w*|carciof\w*|peperon\w*|rucola|radicchio|lattuga|sedano|cetriol\w*|ananas|anguria|melone|albicocc\w*|cilieg\w*|prugne|susine)\b/i.test(hay)) {
    return "Frutta e Verdura";
  }
  if (/\b(ceci|lenticchi\w*|fagiol\w*|cannellin\w*|borlott\w*|pisell\w*|fave|soia|legum\w*|lupini|cicerchia)\b/i.test(hay)) {
    return "Legumi";
  }
  if (/\b(pollo|tacchino|manzo|vitello|maiale|prosciutto|bresaola|salame|mortadella|wurstel|speck|carne|salum\w*|lonza|coppa|pancetta|fesa|petto\s+di\s+pollo|hamburger|polpette|salsicci\w*|cotolett\w*)\b/i.test(hay)) {
    return "Carne e Salumi";
  }
  if (/\b(mandorl\w*|noc\w*|nocciole|pistacchi|anacard\w*|arachid\w*|semi\s+di\s+(chia|lino|zucca|girasole)|frutta\s+secca|pinoli)\b/i.test(hay)) {
    return "Frutta secca";
  }
  if (/\b(tofu|tempeh|seitan|burger\s+vegetal\w*|polpette\s+vegetal\w*|salsicci\w*\s+vegetal\w*|affettat\w*\s+vegetal\w*|soia\s+testurizzat\w*|granulare\s+di\s+soia)\b/i.test(hay)) {
    return "Alternative vegetali";
  }
  if (p.genre && typeof SECTION_ORDER !== "undefined" && SECTION_ORDER.includes(p.genre)) return p.genre;
  if (ing) {
    if (/\b(farina\s+di\s+grano|farina\s+di\s+segale|semola\s+di\s+grano\s+duro)\b/i.test(ing)) return "Pasta, pane e derivati";
  }
  if (/\b(gocce\s+zero|eridania|dolcificant\w*|edulcorant\w*|stevia|sucralosio|acesulfame)\b/i.test(hay)) {
    return "Dolci, Snack e Colazione";
  }
  return "Altro";
}

function getSubGenreRank(genre, p) {
  const hay = `${p?.product_name_it || ""} ${p?.product_name || ""} ${p?.brands || ""}`.toLowerCase();

  if (genre === "Latticini, Formaggi e uova") {
    if (/\b(uov[oa]|albume|tuorlo)\b/i.test(hay)) return 8;
    if (/\b(burro|panna)\b/i.test(hay)) return 7;
    if (/\b(mozzarell\w*|certosa|crescenza|stracchino|ricotta|robiola|mascarpone|fiocchi\s+di\s+latte|caprino|philadelphia|formaggio\s+fresco|spalmabile)\b/i.test(hay)) return 6;
    if (/\b(grana|parmigiano|pecorino|fontina|asiago|gorgonzola|taleggio|provola|scamorza|caciotta|emmental|montasio|toma|stagionat\w*)\b/i.test(hay)) return 5;
    if (/\b(yogurt|yaourt|yomo|skyr)\b/i.test(hay)) return 4;
    if (/\b(kefir)\b/i.test(hay)) return 3;
    // Latte vegetale (avena, soia, mandorla, riso, cocco, avena biologica) raggruppato prima del latte vaccino generico
    if (/\b(bevanda\s+(di\s+|all['\u2019]\s*|alla\s+)?(avena|soia|mandorla|riso|cocco|vegetale)|latte\s+(di\s+|all['\u2019]\s*|alla\s+)?(avena|soia|mandorla|riso|cocco|vegetale)|avena\s+biologic\w*)\b/i.test(hay)) return 1;
    if (/\b(latte)\b/i.test(hay)) return 2;
    return 9;
  }

  if (genre === "Pasta, pane e derivati") {
    if (/\b(rana|tortell\w*|raviol\w*|cappellett\w*|agnolott\w*|pasta\s+(fresca|surgelata|ripiena)|surgelat\w*)\b/i.test(hay)) return 2;
    if (/\b(ditalon\w*|conchigl\w*|trofie|orecchiett\w*|bucatini|linguine|tagliolin\w*|pappardell\w*|caserecc\w*|gramigna|stelline|risoni|pasta|spaghett\w*|penn\w*|fusill\w*|rigaton\w*|maccheron\w*|tagliatell\w*|farfall\w*|sedan\w*|mezze\s*maniche|paccher\w*|tortiglion\w*|gnocch\w*|lasagn\w*)\b/i.test(hay)) return 1;
    if (/\b(riso|basmati|venere|farro|orzo|miglio|quinoa)\b/i.test(hay)) return 3;
    // Pani morbidi (pan bauletto, pancarrè, tramezzini, pagnotta, pane)
    if (/\b(pan\s*bauletto|bauletto|pancarr[eè]|tramezzin\w*|pane|pagnotta|piadina|focaccia)\b/i.test(hay) && !/\b(pan\s*grattat\w*|pangrattat\w*)\b/i.test(hay)) return 4;
    if (/\b(pan\s*grattat\w*|pangrattat\w*)\b/i.test(hay)) return 5;
    if (/\b(semola|farina|segale|avena)\b/i.test(hay)) return 6;
    if (/\b(cracker|grissin\w*|fette\s+biscottate|frisell\w*|tarall\w*|gallette)\b/i.test(hay)) return 7;
    return 8;
  }

  if (genre === "Legumi") {
    if (/\b(fagiol\w*|cannellin\w*|borlott\w*)\b/i.test(hay)) return 1;
    if (/\b(lenticchi\w*)\b/i.test(hay)) return 2;
    if (/\b(ceci|cece)\b/i.test(hay)) return 3;
    if (/\b(pisell\w*|fave|fava)\b/i.test(hay)) return 4;
    if (/\b(soia|lupini|cicerchia)\b/i.test(hay)) return 5;
    return 6;
  }

  if (genre === "Frutta e Verdura") {
    const sub = detectProductSubtype(p);
    if (sub === "fruit") return 1;
    if (sub === "vegetable") return 2;
    return 3;
  }

  if (genre === "Bevande") {
    if (/\b(acqua)\b/i.test(hay)) return 1;
    if (/\b(t[eè]\b|t[eè]\s*(verde|nero|bianco|rosso|freddo)|the\b|green\s+tea|infuso|tisana|camomilla)\b/i.test(hay)) return 2;
    if (/\b(caff[eè]|espresso|orzo\s+solubile|cicoria|cappuccino|ginseng|cff[eè])\b/i.test(hay)) return 3;
    if (/\b(succo|nettare|spremuta|bibita|bevanda)\b/i.test(hay)) return 4;
    return 5;
  }

  if (genre === "Pesce e prodotti ittici") {
    if (/\b(vongol\w*|cozz\w*|gamber\w*|calamar\w*|polpo|polpi|seppi\w*|mazzancoll\w*)\b/i.test(hay)) return 4;
    // Filetti di tonno / tonno e sgombro / filetti di sgombro raggruppati insieme
    if (/\b(filetti\s+di\s+tonno|tonno)\b/i.test(hay)) return 2;
    if (/\b(filetti\s+di\s+sgombro|sgombro)\b/i.test(hay)) return 3;
    if (/\b(sardin\w*|alici|acciugh\w*|fume|affumicat\w*|surimi|conserv\w*)\b/i.test(hay)) return 3;
    if (/\b(salmon\w*|orata|branzino|merluzzo|nasello|platess\w*|trota|spigola|pesce)\b/i.test(hay)) return 1;
    return 5;
  }

  if (genre === "Dolci, Snack e Colazione") {
    if (/\b(muesli|müsli|granola|corn\s*flakes|fiocchi\s+di\s+mais|cereali|quaker|vitalis|traube)\b/i.test(hay)) return 1;
    if (/\b(biscott\w*|frollin\w*|wafer)\b/i.test(hay)) return 2;
    if (/\b(confettur\w*|marmellat\w*|crema\s+spalmabile)\b/i.test(hay)) return 3;
    if (/\b(cioccolat\w*|fondente|cacao)\b/i.test(hay)) return 4;
    return 5;
  }

  if (genre === "Conserve e Piatti pronti") {
    if (/\b(passata|polpa|pelati|concentrato)\b/i.test(hay)) return 1;
    if (/\b(sugo|sugh\w*|rag[uù]|pesto)\b/i.test(hay)) return 2;
    if (/\b(sottacet\w*|sott['\u2019]olio|agrodolce|in\s+aceto|oliv\w*|carciof\w*|giardinier\w*|caponat\w*)\b/i.test(hay)) return 3;
    return 4;
  }

  if (genre === "Condimenti, Oli e Spezie") {
    if (/\b(olio|extravergine|evo)\b/i.test(hay)) return 1;
    if (/\b(aceto)\b/i.test(hay)) return 2;
    if (/\b(senape|maionese|salsa\s+di\s+soia|ketchup)\b/i.test(hay)) return 3;
    return 4;
  }

  return 50;
}

function detectProductCategoryKey(p) {
  const sub = detectProductSubtype(p);
  if (sub === "breadcrumbs") return "breadcrumbs_coating";
  if (sub === "bread") return "bread_meal";
  if (sub === "fruit") return "fruit_berries";
  if (sub === "vegetable") return "vegetables_mushrooms";
  const genre = detectProductGenre(p);
  if (genre === "Latticini, Formaggi e uova") return "yogurt_dairy";
  if (genre === "Pasta, pane e derivati") return "cereals_bakery";
  if (genre === "Dolci, Snack e Colazione") return "sweets_snacks";
  return "general";
}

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

function computeMeritScore(m) {
  let score = 65;
  const reasons = [];

  // Zuccheri nella porzione: penalità graduale e sensibile anche tra 0.5 g e 1.5 g
  if (m.pSugars !== null) {
    if (m.pSugars > 12) {
      const pen = Math.min(30, 22 + Math.round((m.pSugars - 12) * 1.5));
      score -= pen;
      reasons.push(`Zuccheri elevati ${m.pSugars.toFixed(1)} g (-${pen})`);
    } else if (m.pSugars > 5) {
      const pen = 8 + Math.round(((m.pSugars - 5) / 7) * 10);
      score -= pen;
      reasons.push(`Zuccheri ${m.pSugars.toFixed(1)} g (-${pen})`);
    } else if (m.pSugars > 1.0) {
      // Es. 1.4-1.5 g: penalità chiara rispetto a <= 0.6 g (es. 0.5 g)
      const pen = Math.round(3 + ((m.pSugars - 1.0) / 4.0) * 6);
      score -= pen;
      reasons.push(`Zuccheri ${m.pSugars.toFixed(1)} g (-${pen})`);
    } else {
      const bonus = m.pSugars <= 0.6 ? 10 : 7;
      score += bonus;
      reasons.push(`Zuccheri bassi ${m.pSugars.toFixed(1)} g (+${bonus})`);
    }
  }

  // Carboidrati nella porzione: penalità graduale oltre 14 g; micro-scarti (es. 11.4 vs 12.0 vs 12.3 g) non creano salti bruschi
  if (m.pCarbs !== null) {
    if (m.pCarbs > 25) {
      const pen = Math.min(22, 14 + Math.round((m.pCarbs - 25) * 0.8));
      score -= pen;
      reasons.push(`Carboidrati ${m.pCarbs.toFixed(1)} g (-${pen})`);
    } else if (m.pCarbs > 14) {
      const pen = Math.round(2 + ((m.pCarbs - 14) / 11) * 7);
      score -= pen;
      reasons.push(`Carboidrati ${m.pCarbs.toFixed(1)} g (-${pen})`);
    }
  }

  // Fibre nella porzione: contributo graduale
  if (m.pFiber !== null && m.pFiber >= 1.5) {
    const fibBonus = m.pFiber >= 5 ? 9 : (m.pFiber >= 3 ? 7 : Math.round(((m.pFiber - 1.5) / 1.5) * 4));
    if (fibBonus > 0) {
      score += fibBonus;
      reasons.push(`Fibre ${m.pFiber.toFixed(1)} g (+${fibBonus})`);
    }
  }

  const hayIng = `${m.ingText || ""} ${(m.product && (m.product.product_name_it || m.product.product_name)) || ""}`.toLowerCase();
  const isNuts = /\b(noci|noce|mandorle|nocciole|pistacchi|anacardi|semi di lino|semi di girasole|semi di zucca|frutta secca)\b/.test(hayIng);

  // Grassi saturi nella porzione: micro-scarti (es. 0.1 vs 0.2 g) trattati in modo equilibrato
  if (m.pSat !== null) {
    if (m.pSat > 4 && !isNuts) {
      const pen = Math.min(22, 14 + Math.round((m.pSat - 4) * 1.5));
      score -= pen;
      reasons.push(`Saturi ${m.pSat.toFixed(1)} g (-${pen})`);
    } else if (m.pSat > 4 && isNuts) {
      const pen = Math.min(8, Math.round((m.pSat - 3) * 1.5));
      score -= pen;
      reasons.push(`Frutta secca · saturi ${m.pSat.toFixed(1)} g (-${pen})`);
    } else if (m.pSat > 2) {
      const pen = Math.round(3 + ((m.pSat - 2) / 2) * 6);
      score -= pen;
      reasons.push(`Saturi ${m.pSat.toFixed(1)} g (-${pen})`);
    } else if (m.pSat <= 1.0) {
      const bonus = m.pSat <= 0.4 ? 6 : 4;
      score += bonus;
      reasons.push(`Saturi bassi ${m.pSat.toFixed(1)} g (+${bonus})`);
    }
  }

  // Sale nella porzione
  if (m.pSalt !== null && m.pSalt > 1) {
    const saltPen = Math.min(14, 6 + Math.round((m.pSalt - 1) * 4));
    score -= saltPen;
    reasons.push(`Sale ${m.pSalt.toFixed(1)} g (-${saltPen})`);
  }

  const highRiskCount = typeof m.highRiskAdd === "number"
    ? m.highRiskAdd
    : countHighRiskAdditives(m.product, m.ingText);
  const modRiskCount = typeof m.modRiskAdd === "number" ? m.modRiskAdd : 0;
  if (highRiskCount > 0) {
    const pen = 18 * highRiskCount;
    score -= pen;
    reasons.push(`Additivi alto rischio (${highRiskCount}) (-${pen})`);
  }
  if (modRiskCount > 0) {
    const modPen = Math.min(12, modRiskCount * 3);
    score -= modPen;
    reasons.push(`Additivi da valutare (${modRiskCount}) (-${modPen})`);
  }
  if (m.hasKnownAlcohol) {
    score -= 35;
    reasons.push("Alcol (-35)");
  }
  if (m.isSimpleFood) {
    score += 8;
    reasons.push("Alimento semplice verificato (+8)");
  }

  let finalScore = Math.max(0, Math.min(100, Math.round(score)));
  const hasRed = m.diabetesColor === "red" || m.liverColor === "red" || highRiskCount > 0 || m.hasKnownAlcohol;
  const hasOrange = m.diabetesColor === "orange" || m.liverColor === "orange";

  if (hasRed) {
    if (finalScore > 44) {
      finalScore = 44;
      reasons.push("Tetto 44/100 per semaforo rosso o additivi/alcol");
    }
  } else if (hasOrange) {
    // Invece di appiattire tutti i prodotti arancioni a 69/100, calcola un punteggio differenziato nella fascia 58-69
    // così differenze reali su zuccheri, fibre o saturi restano visibili nel confronto.
    const sugPenalty = m.pSugars !== null ? Math.min(6, Math.round(m.pSugars * 2.5)) : 2;
    const fibBonus = m.pFiber !== null ? Math.min(3, Math.round(m.pFiber)) : 0;
    const satPenalty = (m.pSat !== null && m.pSat > 1.5) ? Math.min(4, Math.round((m.pSat - 1.5) * 1.5)) : 0;
    const bandScore = Math.max(58, Math.min(69, 67 - sugPenalty + fibBonus - satPenalty));
    if (finalScore > bandScore) {
      finalScore = bandScore;
      reasons.push(`Fascia attenzione ${bandScore}/100 (zuccheri/fibre/saturi)`);
    }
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

const MICRONUTRIENT_PROFILES = [
  { key: "mela", label: "Mela", match: /\b(mela|mele|golden|fuji|renetta|granny smith|stark)\b/i, water: "~85–86 g/100 g", minerals: "Potassio (~107 mg), Fosforo (~11 mg)", vitamins: "Vitamina C (~4,6 mg), Vitamina K", antioxidants: "Quercetina (buccia), catechine, polifenoli" },
  { key: "pera", label: "Pera", match: /\b(pera|pere|abate|kaiser|william)\b/i, water: "~84–85 g/100 g", minerals: "Potassio (~116 mg), Rame", vitamins: "Vitamina C (~4,3 mg), Vitamina K", antioxidants: "Flavonoli, acidi fenolici" },
  { key: "banana", label: "Banana", match: /\b(banana|banane)\b/i, water: "~75 g/100 g", minerals: "Potassio (~358 mg), Magnesio (~27 mg)", vitamins: "Vitamina B6 (~0,37 mg), Vitamina C", antioxidants: "Dopamina endogena (tracce), catechine" },
  { key: "agrumi", label: "Agrumi (arancia/limone/mandarino)", match: /\b(arancia|arance|mandarino|mandarini|clementine|limone|limoni|pompelmo)\b/i, water: "~87–89 g/100 g", minerals: "Potassio (~170–181 mg), Calcio (~40 mg)", vitamins: "Vitamina C (~50–53 mg), Folati (B9)", antioxidants: "Esperidina, flavonoidi, carotenoidi" },
  { key: "frutti_bosco", label: "Frutti di bosco", match: /\b(fragola|fragole|mirtillo|mirtilli|lamponi|more|ribes)\b/i, water: "~85–91 g/100 g", minerals: "Potassio (~77–153 mg), Manganese", vitamins: "Vitamina C (~25–59 mg), Vitamina K", antioxidants: "Antocianine, acido ellagico, polifenoli" },
  { key: "uva", label: "Uva", match: /\b(uva|uve)\b/i, water: "~81 g/100 g", minerals: "Potassio (~191 mg), Rame", vitamins: "Vitamina K, Vitamina C", antioxidants: "Resveratrolo, antocianine, proantocianidine" },
  { key: "kiwi", label: "Kiwi", match: /\b(kiwi)\b/i, water: "~83 g/100 g", minerals: "Potassio (~312 mg), Magnesio", vitamins: "Vitamina C (~92 mg), Vitamina E, K", antioxidants: "Luteina, zeaxantina, polifenoli" },
  { key: "foglia", label: "Verdure a foglia (spinaci/lattuga/rucola)", match: /\b(spinaci|lattuga|rucola|cicoria|radicchio|bietole|cavolo nero|verza)\b/i, water: "~91–95 g/100 g", minerals: "Potassio, Magnesio, Ferro (biodisp. moderata)", vitamins: "Vitamina K, Folati (B9), Vitamina A/beta-carotene", antioxidants: "Luteina, zeaxantina, clorofilla" },
  { key: "pomodoro", label: "Pomodoro", match: /\b(pomodoro|pomodori|ciliegini|datterini)\b/i, water: "~94 g/100 g", minerals: "Potassio (~237 mg), Fosforo", vitamins: "Vitamina C (~14 mg), Folati", antioxidants: "Licopene (specie se cotto), beta-carotene" },
  { key: "carota", label: "Carota", match: /\b(carota|carote)\b/i, water: "~88 g/100 g", minerals: "Potassio (~320 mg), Calcio", vitamins: "Vitamina A (beta-carotene), Vitamina K", antioxidants: "Beta-carotene, luteina" },
  { key: "zucchine_cetrioli", label: "Zucchine / Cetrioli / Peperoni", match: /\b(zucchina|zucchine|cetriolo|cetrioli|peperone|peperoni|melanzana|melanzane)\b/i, water: "~92–96 g/100 g", minerals: "Potassio, Magnesio", vitamins: "Vitamina C (alta nei peperoni), Folati", antioxidants: "Quercetina, luteina, capsaicinoidi/carotenoidi" },
  { key: "broccoli_cavoli", label: "Crucifere (broccoli/cavolfiore)", match: /\b(broccoli|broccolo|cavolfiore|cavolini)\b/i, water: "~89–92 g/100 g", minerals: "Potassio (~293–316 mg), Calcio", vitamins: "Vitamina C (~48–89 mg), Vitamina K, Folati", antioxidants: "Sulforafano, glucosinolati, luteina" },
  { key: "noci", label: "Noci", match: /\b(noci|noce)\b/i, water: "~4 g/100 g", minerals: "Magnesio (~158 mg), Rame, Fosforo, Manganese", vitamins: "Vitamina E, Vitamina B6, Folati", antioxidants: "Acido ellagico, polifenoli, omega-3 ALA" },
  { key: "mandorle_nocciole", label: "Mandorle / Nocciole / Frutta secca", match: /\b(mandorle|mandorla|nocciole|nocciola|pistacchi|anacardi|frutta secca)\b/i, water: "~4–6 g/100 g", minerals: "Magnesio, Calcio, Potassio, Ferro", vitamins: "Vitamina E (molto elevata), Vitamina B2", antioxidants: "Tocoferoli, flavonoidi, fitosteroli" },
  { key: "semi", label: "Semi oleosi (lino/girasole/zucca)", match: /\b(semi di lino|semi di girasole|semi di zucca|semi di chia)\b/i, water: "~5–7 g/100 g", minerals: "Magnesio, Zinco, Fosforo, Ferro", vitamins: "Vitamina E, Vitamine del gruppo B", antioxidants: "Lignani (lino), acidi fenolici, fitosteroli" },
  { key: "pesce_azzurro", label: "Pesce azzurro / Sgombro / Alici / Sardine", match: /\b(sgombro|alici|acciughe|sardine|sarde|aringhe|pesce azzurro)\b/i, water: "~63–73 g/100 g", minerals: "Fosforo, Potassio, Selenio, Iodio", vitamins: "Vitamina D, Vitamina B12, Niacina (B3)", antioxidants: "Omega-3 EPA/DHA, coenzima Q10" },
  { key: "salmone_trota", label: "Salmone / Trota", match: /\b(salmone|trota)\b/i, water: "~60–74 g/100 g", minerals: "Potassio, Fosforo, Selenio", vitamins: "Vitamina D, Vitamina B12, Vitamina B6", antioxidants: "Astaxantina, omega-3 EPA/DHA" },
  { key: "merluzzo_branzino", label: "Merluzzo / Nasello / Orata / Branzino", match: /\b(merluzzo|nasello|orata|branzino|spigola|platessa|sogliola)\b/i, water: "~78–82 g/100 g", minerals: "Fosforo, Potassio, Iodio, Selenio", vitamins: "Vitamina B12, Vitamina B6, Niacina", antioxidants: "Taurina, peptidi marini, selenio" }
];

function getMicronutrientProfile(product, customMicro) {
  const custom = customMicro || product?._customMicronutrients || null;
  const name = `${product?.product_name_it || ""} ${product?.product_name || ""} ${product?.ingredients_text_it || ""} ${product?.ingredients_text || ""}`.trim();
  const matched = MICRONUTRIENT_PROFILES.find(m => m.match.test(name));
  const water = (custom && custom.water) || (matched ? matched.water : "");
  const minerals = (custom && custom.minerals) || (matched ? matched.minerals : "");
  const vitamins = (custom && custom.vitamins) || (matched ? matched.vitamins : "");
  const antioxidants = (custom && custom.antioxidants) || (matched ? matched.antioxidants : "");
  if (!water && !minerals && !vitamins && !antioxidants) return null;
  return {
    source: custom && (custom.water || custom.minerals || custom.vitamins || custom.antioxidants) ? "Manuale" : `Stima base (${matched.label})`,
    water: water || "—",
    minerals: minerals || "—",
    vitamins: vitamins || "—",
    antioxidants: antioxidants || "—"
  };
}
