const ADDITIVE_DB = {
  E102: { name: "Tartrazina", risk: "high", label: "Sconsigliato" },
  E110: { name: "Giallo tramonto", risk: "high", label: "Sconsigliato" },
  E122: { name: "Azorubina", risk: "high", label: "Sconsigliato" },
  E124: { name: "Ponceau 4R", risk: "high", label: "Sconsigliato" },
  E129: { name: "Rosso Allura", risk: "high", label: "Sconsigliato" },
  E150C: { name: "Caramello ammoniacale", risk: "limited", label: "Moderato" },
  E150D: { name: "Caramello solfito-ammoniacale", risk: "high", label: "Sconsigliato" },
  E171: { name: "Biossido di titanio", risk: "high", label: "Evitare" },
  E211: { name: "Benzoato di sodio", risk: "limited", label: "Moderato" },
  E220: { name: "Anidride solforosa", risk: "limited", label: "Moderato" },
  E249: { name: "Nitrito di potassio", risk: "high", label: "Sconsigliato" },
  E250: { name: "Nitrito di sodio", risk: "high", label: "Sconsigliato" },
  E251: { name: "Nitrato di sodio", risk: "limited", label: "Moderato" },
  E252: { name: "Nitrato di potassio", risk: "limited", label: "Moderato" },
  E320: { name: "BHA (antiossidante)", risk: "high", label: "Sconsigliato" },
  E321: { name: "BHT (antiossidante)", risk: "high", label: "Sconsigliato" },
  E330: { name: "Acido citrico", risk: "none", label: "Sicuro" },
  E300: { name: "Acido ascorbico (Vit. C)", risk: "none", label: "Sicuro" },
  E322: { name: "Lecitine", risk: "none", label: "Sicuro" },
  E407: { name: "Carragenina", risk: "limited", label: "Moderato" },
  E412: { name: "Gomma di guar", risk: "none", label: "Sicuro" },
  E415: { name: "Gomma di xantano", risk: "none", label: "Sicuro" },
  E471: { name: "Mono- e digliceridi degli acidi grassi", risk: "limited", label: "Ultra-processato" },
  E621: { name: "Glutammato monosodico", risk: "limited", label: "Moderato" },
  E950: { name: "Acesulfame K", risk: "limited", label: "Moderato" },
  E951: { name: "Aspartame", risk: "limited", label: "Moderato" },
  E955: { name: "Sucralosio", risk: "limited", label: "Moderato" }
};

function classifyAdditive(tag) {
  const code = String(tag || "").replace(/^en:/i, "").toUpperCase().trim();
  if (ADDITIVE_DB[code]) {
    return { code, ...ADDITIVE_DB[code] };
  }
  return { code, name: "Additivo alimentare", risk: "limited", label: "Da valutare" };
}

const DAILY_SUGAR_LIMIT_G = 25;

function detectProductGenre(p) {
  const cats = Array.isArray(p?.categories_tags) ? p.categories_tags.join(" ") : "";
  const rawTitle = `${p?.product_name_it || ""} ${p?.product_name || ""} ${p?.brands || ""}`;
  const text = `${cats} ${rawTitle}`.toLowerCase().replace(/_/g, "-");
  const alcohol100 = Number(p?.nutriments?.alcohol_100g);

  // Esclusioni per evitare che "in aceto di vino", "sardine all'olio" o "muesli" finiscano in Bevande o Condimenti
  const isPreservedInVinegarOrOil = /\b(in-aceto|in aceto|agrodolce|sottaceti|sottoli|sott-olio|denocciolat|taggiasca|sardine|tonno|sgombro|carciofi-tagliati|carciofi tagliati|cipolline|cetrioli-in|melanzane-con)\b/i.test(text);
  const isPlantDrink = /(bevanda-di-soia|bevanda di soia|latte-di-soia|latte di soia|bevanda-di-avena|bevanda di avena|latte-d-avena|latte d avena|bevanda-di-mandorla|bevanda di mandorla|latte-di-mandorla|latte di mandorla|bevanda-di-riso|latte-di-riso|soya-milks|oat-milks|almond-milks|rice-milks)/i.test(text);
  const isNonAlcoholFood = /(olive|olives|taggiasca|tonno|sgombro|sardine|vongol|cozz|calamar|gamber|polpo|carciofi|peperoncino|cioccolato|chocolate|cacao|muesli|musli|cruesli|cuesli|knusper|corn-flakes|yogurt|skyr|muller|müller|cipolline|cetrioli|melanzane)/i.test(text);

  // 12. Bevande (acqua, caffè, tè e infusi, succhi di frutta, bibite, vino, birra, alcolici)
  if (
    !isPreservedInVinegarOrOil &&
    !isPlantDrink &&
    !isNonAlcoholFood &&
    (
      (Number.isFinite(alcohol100) && alcohol100 > 0.5) ||
      /\b(alcoholic-beverages|wines|beers|spirits|liqueurs|waters|coffees|teas|fruit-juices|sodas|vino|vini|birra|birre|prosecco|spumante|franciacorta|champagne|barbera|nebbiolo|chianti|amarone|lambrusco|vermentino|chardonnay|merlot|cabernet|sangiovese|whisky|whiskey|rum|gin|vodka|grappa|amaro|amari|liquore|liquori|sidro|cider|aperitivo|vermuth|cognac|brandy|tequila|acqua|caffe|caffè|espresso|moka|the|tè|infuso|infusi|tisana|tisane|succo|succhi|spremuta|nettare|bibita|bibite|cola|aranciata|chinotto|limonata|te-freddo|tè-freddo)\b/i.test(text)
    )
  ) {
    return "Bevande";
  }

  // 7. Alternative vegetali (bevande vegetali, yogurt vegetali, tofu, tempeh)
  if (
    isPlantDrink ||
    /\b(tofu|tempeh|seitan|yogurt-vegetale|yogurt vegetale|dessert-di-soia|budino-di-soia|formaggio-vegetale|mozzarella-vegetale|burger-vegetale|cotoletta-vegetale)\b/i.test(text)
  ) {
    return "Alternative vegetali";
  }

  // 5. Pesce e prodotti ittici (prima di Condimenti/Oli così "Sardine all'olio di semi" resta qui)
  if (
    /\b(vongole|vongola|cozze|cozza|calamari|calamaro|gamberi|gambero|gamberetti|polpo|seppie|seppia|molluschi|mollusca|crostacei|scampi|astice|tonno|sgombro|sardine|sardina|alici|alice|acciughe|acciuga|salmone|merluzzo|nasello|orata|branzino|trota|baccala|baccalà|pesce|fish|seafood|ittici|conserve-di-pesce|canned-fish)\b/i.test(text)
  ) {
    return "Pesce e prodotti ittici";
  }

  // 3. Legumi (prima di Conserve così "Fagioli Borlotti lessati" resta nei Legumi)
  if (
    /\b(legumi|legume|fagioli|fagiolo|borlotti|cannellini|spagna|neri|rossi|ceci|lenticchie|lenticchia|piselli|pisello|fave|fava|soia|edamame|lupini|cicerchie|beans|chickpeas|lentils|peas)\b/i.test(text)
  ) {
    return "Legumi";
  }

  // 11. Dolci, Snack e Colazione (biscotti, merendine, cioccolato, miele, marmellate, zucchero, gelati, snack salati/patatine, cereali colazione/muesli/cruesli/corn flakes)
  if (
    /\b(biscuit|biscotti|frollini|wafer|merendine|merendina|brioche|croissant|torta|dolci|dolce|cioccolato|chocolate|cacao|miele|honey|marmellata|marmellate|confettura|confetture|composta|composte|jams|marmalades|zucchero|sugar|gelato|gelati|sorbetto|pancake|crema-spalmabile|creme-spalmabili|nutella|nocciolata|patatine|chips|snack-salati|salted-snacks|popcorn|nachos|tortilla-chips|salatini|corn-flakes|corn flakes|cereali-da-colazione|breakfast-cereals|muesli|musli|cruesli|cuesli|knusper|granola|porridge|fiocchi-d-avena|fiocchi d avena)\b/i.test(text)
  ) {
    return "Dolci, Snack e Colazione";
  }

  // 10. Conserve e Piatti pronti (passata e pelati, sottaceti, sottoli, olive, carciofi/melanzane/cetrioli/cipolline conservati, crêpes salate, sughi pronti, zuppe, minestrone, piatti pronti)
  if (
    /\b(passata|pelati|pomodori-pelati|polpa-di-pomodoro|sottaceti|sottoli|sott-olio|in-aceto|in aceto|agrodolce|giardiniera|olive|olives|taggiasca|denocciolat|carciofi-tagliati|carciofi tagliati|melanzane-con|cetrioli-in|cipolline|sugo|sughi|ragu|ragù|pesto|zuppa|zuppe|minestrone|minestre|vellutata|vellutate|piatto-pronto|piatti-pronti|crepes|crêpes|lasagne|cannelloni|gnocchi-alla-sorrentina|cotto-a-vapore|ready-meals|soups|canned-tomatoes|pickles|olives)\b/i.test(text)
  ) {
    return "Conserve e Piatti pronti";
  }

  // 2. Pasta, pane e derivati (prima di Carne e Latticini così Cappelletti Crudo e Ravioli Vitello restano qui)
  if (
    /\b(pasta|cappelletti|ravioli|tortellini|tortelloni|agnolotti|pansoti|pasta-fresca|pasta-ripiena|spaghetti|penne|fusilli|rigatoni|tagliatelle|maccheroni|gnocchi|riso|rice|basmati|venere|farro|orzo|miglio|grano-saraceno|couscous|quinoa|pane|bread|panbauletto|pancarre|fette-biscottate|cracker|crackers|grissini|taralli|gallette|piadina|focaccia|farina|farine|semola|amidi)\b/i.test(text)
  ) {
    return "Pasta, pane e derivati";
  }

  // 9. Condimenti, Oli e Spezie (olio EVO e di semi, aceto, sale, spezie ed erbe essiccate, salse pronte, maionese, senape, dadi)
  if (
    /\b(olio-extravergine|olio extravergine|olio-di-oliva|olio di oliva|olio-di-semi|olio di semi|olio-di-girasole|olio-di-mais|olio|oils|vegetable-oils|aceto|aceto-balsamico|aceto-di-mele|vinegar|sale|salt|spezie|spezia|spices|origano|rosmarino|salvia|alloro|pepe|peperoncino-in-polvere|curcuma|cannella|paprika|zafferano|dado|dadi|brodo|maionese|mayonnaise|senape|mustard|ketchup|barbecue|condimento|condimenti)\b/i.test(text)
  ) {
    return "Condimenti, Oli e Spezie";
  }

  // 8. Frutta secca (noci, mandorle, nocciole, pistacchi, semi di zucca/lino/chia, creme 100% frutta secca)
  if (
    /\b(frutta-secca|frutta secca|noci|noce|mandorle|mandorla|nocciole|nocciola|pistacchi|pistacchio|anacardi|arachidi|pinoli|semi-di-zucca|semi-di-lino|semi-di-chia|semi-di-girasole|semi-di-sesamo|burro-d-arachidi|crema-di-nocciole-100|crema-di-mandorle|nuts|seeds)\b/i.test(text)
  ) {
    return "Frutta secca";
  }

  // 6. Latticini, Formaggi e uova (latte vaccino, yogurt, skyr, müller, formaggi freschi e stagionati, burro, panna, ricotta, uova)
  if (
    /\b(latte|milk|yogurt|skyr|kefir|muller|müller|formaggio|formaggi|cheese|ricotta|mozzarella|stracchino|robiola|gorgonzola|parmigiano|grana|pecorino|fontina|provola|caciotta|burro|butter|panna|cream|fiocchi-di-latte|uova|uovo|eggs|egg)\b/i.test(text)
  ) {
    return "Latticini, Formaggi e uova";
  }

  // 4. Carne e Salumi (carni fresche bianche e rosse, affettati, insaccati, carni conservate)
  if (
    /\b(carne|carni|meat|pollo|tacchino|manzo|vitello|maiale|agnello|coniglio|prosciutto|crudo|cotto|salame|salumi|affettati|bresaola|mortadella|wurstel|würstel|salsiccia|coppa|pancetta|speck|insaccati|hamburger-di-carne)\b/i.test(text)
  ) {
    return "Carne e Salumi";
  }

  // 1. Frutta e Verdura (frutta fresca, frutti di bosco, già lavata/in busta, tuberi come patate, funghi ed erbe aromatiche fresche)
  if (
    /\b(frutta|fruit|fruits|frutti-di-bosco|frutti di bosco|mirtilli|mirtillo|lamponi|lampone|more|mora|fragole|fragola|ribes|mele|mela|pere|pera|banane|banana|arance|arancia|pesche|pesca|albicocche|albicocca|uva|kiwi|ananas|mango|avocado|verdura|verdure|ortaggi|vegetables|patate|patata|tuberi|funghi|fungo|mushrooms|erbe-aromatiche|basilico|prezzemolo|menta-fresca|coriandolo|carciofi|carciofo|finocchi|finocchio|broccoli|broccolo|spinaci|spinacino|zucchine|zucchina|pomodori|pomodoro|carote|carota|radicchio|rucola|insalata|melanzane|cavolfiore|cetrioli|cipolle|porri|sedano|peperoni|peperone)\b/i.test(text)
  ) {
    return "Frutta e Verdura";
  }

  return "Conserve e Piatti pronti";
}

function detectProductCategoryKey(p) {
  const g = detectProductGenre(p);
  const text = `${Array.isArray(p?.categories_tags) ? p.categories_tags.join(" ") : ""} ${p?.product_name_it || ""} ${p?.product_name || ""}`.toLowerCase().replace(/_/g, "-");

  if (g === "Bevande") {
    const alcohol100 = Number(p?.nutriments?.alcohol_100g);
    if ((Number.isFinite(alcohol100) && alcohol100 > 0.5) || /\b(vino|vini|birra|birre|prosecco|spumante|whisky|rum|gin|vodka|grappa|amaro|liquore|sidro|cider|aperitivo)\b/i.test(text)) {
      return "alcohol";
    }
    return "drinks";
  }
  if (g === "Pasta, pane e derivati") {
    if (/(cracker|grissini|taralli|gallette|fette-biscottate)/i.test(text)) return "crackers";
    if (/(riso|rice|basmati|venere|orzo|farro)/i.test(text)) return "rice";
    if (/(pasta|cappelletti|ravioli|tortellini|spaghetti|penne|fusilli|rigatoni)/i.test(text)) return "pasta";
    return "bread";
  }
  if (g === "Dolci, Snack e Colazione") {
    if (/(corn-flakes|cereali|muesli|musli|cruesli|cuesli|knusper|granola|porridge|fiocchi-d-avena)/i.test(text)) return "cereals";
    return /(cioccolato|chocolate|cacao)/i.test(text) ? "chocolate" : "biscuits";
  }
  if (g === "Pesce e prodotti ittici") return "fish";
  if (g === "Latticini, Formaggi e uova") return "yogurt";
  if (g === "Carne e Salumi") return "cured_meats";
  if (g === "Legumi") return "legumes";
  if (g === "Frutta secca") return "nuts";
  if (g === "Condimenti, Oli e Spezie") return "condiments";
  if (g === "Frutta e Verdura") return "produce";
  if (g === "Alternative vegetali") return "plant_alt";
  return "general";
}

const ITALIAN_SUPERMARKET_ALTERNATIVES = {
  alcohol: [
    { name: "Acqua frizzante con limone fresco, zenzero o cetriolo", benefit: "Nessun apporto di alcol né zuccheri liberi a carico del fegato." },
    { name: "Tè verde freddo o infuso non zuccherato", benefit: "Alternativa serale o conviviale senza impatto epatico o glicemico." }
  ],
  crackers: [
    { name: "Cracker integrali ai semi di lino e girasole (es. Misura Fibrextra / Wasa Integrali)", benefit: "Più fibre e minor carico glicemico rispetto ai cracker raffinati." },
    { name: "Gallette di lenticchie rosse o ceci 100% legumi", benefit: "Proteine vegetali e niente farina 00." },
    { name: "Pane di segale integrale a fette sottili (tipo Pema)", benefit: "Rilascio lento dei carboidrati." }
  ],
  biscuits: [
    { name: "Biscotti ai fiocchi d'avena senza zuccheri aggiunti", benefit: "Meno zuccheri semplici e presenza di beta-glucani." },
    { name: "Frollini integrali con olio extravergine d'oliva e zuccheri contenuti", benefit: "Evita grassi tropicali o idrogenati." },
    { name: "Yogurt greco bianco + 10g cioccolato fondente 85% e 3 noci", benefit: "Dolce bilanciato con proteine e grassi buoni." }
  ],
  pasta: [
    { name: "Pasta 100% integrale trafilata al bronzo", benefit: "Più fibre per modulare la risposta glicemica." },
    { name: "Pasta di legumi 100% (ceci, lenticchie rosse o piselli)", benefit: "Meno carboidrati e più proteine vegetali." },
    { name: "Pasta di farro integrale o grano saraceno", benefit: "Ottima alternativa ai cereali raffinati." }
  ],
  rice: [
    { name: "Riso Basmati integrale o Riso Venere / Rosso integrale", benefit: "Indice glicemico più contenuto rispetto al riso bianco." },
    { name: "Orzo o Farro integrale in chicchi", benefit: "Buon apporto di fibre solubili." },
    { name: "Mix cereali e legumi pronti al vapore senza salse", benefit: "Già abbinato a fonte proteica vegetale." }
  ],
  bread: [
    { name: "Pane 100% integrale a lievitazione naturale", benefit: "Migliore gestione glicemica rispetto al pancarré raffinato." },
    { name: "Pane di segale integrale o ai semi", benefit: "Fibre elevate e fette sazianti." },
    { name: "Piadina integrale con olio extravergine d'oliva", benefit: "Senza grassi animali o raffinati." }
  ],
  cereals: [
    { name: "Fiocchi d'avena integrali al naturale (senza zuccheri aggiunti)", benefit: "Beta-glucani utili per glicemia e colesterolo LDL." },
    { name: "Muesli senza zuccheri aggiunti con frutta secca", benefit: "Evita zuccheri liberi aggiunti e sciroppi." },
    { name: "Crusca d'avena o fiocchi integrali ricchi di fibre", benefit: "Rallenta l'assorbimento del glucosio." }
  ],
  yogurt: [
    { name: "Yogurt greco bianco intero o 2% senza zuccheri aggiunti", benefit: "Proteine sazianti e pochi zuccheri." },
    { name: "Kefir bianco al naturale senza zuccheri aggiunti", benefit: "Fermenti senza zuccheri aggiunti." },
    { name: "Skyr bianco naturale + cannella e frutti di bosco", benefit: "Alto tenore proteico e basso impatto glicemico." }
  ],
  drinks: [
    { name: "Acqua, tè verde o infusi non zuccherati", benefit: "Zero zuccheri aggiunti e zero fruttosio liquido." },
    { name: "Acqua frizzante con limone fresco o zenzero", benefit: "Idratazione senza carico glicemico." }
  ],
  cured_meats: [
    { name: "Bresaola o fesa di tacchino/pollo al naturale", benefit: "Pochi grassi saturi e buone proteine." },
    { name: "Sgombro o tonno al naturale / in olio EVO", benefit: "Fonte proteica con Omega-3." }
  ],
  fish: [
    { name: "Sgombro, sardine o filetti di tonno in vetro/lattina con olio EVO", benefit: "Ottima fonte proteica e di Omega-3." },
    { name: "Filetti di merluzzo, nasello o salmone al naturale", benefit: "Pratici e versatili per il pasto." }
  ],
  chocolate: [
    { name: "Cioccolato fondente extra 85%–90% cacao", benefit: "Meno zuccheri e più cacao." },
    { name: "Cacao amaro in polvere nello yogurt greco", benefit: "Gusto intenso senza zuccheri aggiunti." }
  ],
  general: [
    { name: "Versione integrale o senza zuccheri aggiunti della stessa categoria", benefit: "Riduce zuccheri liberi e picco glicemico." },
    { name: "Alimento semplice con lista ingredienti essenziale", benefit: "Evita lavorazioni superflue e zuccheri nascosti." }
  ]
};

function isSimpleOrWholeFood(p, ingText, carbs, sugars, sat) {
  const txt = `${ingText} ${p?.product_name_it || ""} ${p?.product_name || ""} ${(p?.categories_tags || []).join(" ")}`.toLowerCase();
  const cleanIng = ingText.trim().toLowerCase();

  const singleIngredientLike =
    cleanIng.length > 0 &&
    cleanIng.length <= 75 &&
    !cleanIng.includes(",") &&
    !/(sciroppo|zucchero|glucosio|fruttosio|amido|farina|olio di palma|idrogenat|conservant|colorant|aroma)/i.test(cleanIng);

  const wholeOrSimpleCategory =
    /(tè verde|the verde|green tea|infuso|tisana|tonno al naturale|filetti di tonno|sardine|vongole|cozze|calamari|gamberi|polpo|molluschi|carciofi|peperoncino|olive|olives|finocchi|broccoli|spinaci|zucchine|legumi|fagioli|ceci|lenticchie|frutti di bosco|mirtilli|lamponi|more|fragole)/i.test(txt) &&
    !/\b(merendina|biscotto|biscotti|brioche|dolce|torta|wafer|gelato|bibita|cola|succo|impanat|fritt|confettura|marmellata)\b/i.test(txt);

  const lowSugarAndSat = (sugars === null || sugars <= 5) && (sat === null || sat <= 3.5);
  return (singleIngredientLike || wholeOrSimpleCategory) && lowSugarAndSat;
}

function analyzeIngredientRedFlags(p, ev) {
  const rawIng = `${p?.ingredients_text_it || ""} ${p?.ingredients_text || ""}`.toLowerCase();
  const flags = [];

  const fructoseMatch = rawIng.match(/\b(sciroppo di glucosio[- ]fruttosio|sciroppo di fruttosio|fruttosio|sciroppo d['’]agave|succo d['’]uva concentrato|succo di mela concentrato|sciroppo di mais|zucchero invertito|destrosio|maltosio)\b/i);
  if (fructoseMatch) {
    flags.push({
      level: "red",
      title: "Fruttosio libero / Sciroppi",
      detail: `Rilevato "${fructoseMatch[0]}": gli zuccheri liberi e gli sciroppi concentrati gravano sul fegato e favoriscono i picchi glicemici.`
    });
  }

  const fatMatch = rawIng.match(/\b(olio di palma|olio di palmisto|grassi idrogenati|parzialmente idrogenati|margarina)\b/i);
  if (fatMatch || (ev.pSat !== null && ev.pSat > 4.0)) {
    const why = fatMatch
      ? `Rilevato "${fatMatch[0]}"`
      : `Grassi saturi elevati (${ev.pSat.toFixed(1)} g nella porzione)`;
    flags.push({
      level: "red",
      title: "Grassi saturi / Oli critici",
      detail: `${why}: da contenere per fegato e controllo lipidico.`
    });
  }

  const refinedFlourMatch = rawIng.match(/\b(farina di frumento tipo 00|farina di grano tenero tipo 00|farina 00|farina raffinata)\b/i);
  const lowFiber = ev.fiber === null || ev.fiber < 3.5;
  if (refinedFlourMatch && lowFiber) {
    flags.push({
      level: "orange",
      title: "Farina raffinata con poche fibre",
      detail: `Contiene "${refinedFlourMatch[0]}" e poche fibre (${ev.fiber !== null ? ev.fiber.toFixed(1) + " g/100g" : "n.d."}).`
    });
  }

  if (ev.pSalt !== null && ev.pSalt >= 0.9) {
    flags.push({
      level: ev.pSalt >= 1.5 ? "red" : "orange",
      title: "Sale nella porzione",
      detail: `${ev.pSalt.toFixed(2)} g di sale nella porzione (se è pesce o mollusco al naturale, non aggiungere altro sale in cottura).`
    });
  }

  return flags;
}

function buildPortionAndTherapyAdvice(p, ev, currentPortion) {
  const pSugars = ev.pSugars ?? 0;
  const sugarPct = Math.round((pSugars / DAILY_SUGAR_LIMIT_G) * 100);

  let recommendedPortion = currentPortion;
  if (ev.carbs !== null && ev.carbs > 0) {
    const maxPortionByCarbs = Math.floor((15 / ev.carbs) * 100);
    const maxPortionBySugars = (ev.sugars !== null && ev.sugars > 0)
      ? Math.floor((5 / ev.sugars) * 100)
      : maxPortionByCarbs;
    const target = Math.max(15, Math.min(250, Math.min(maxPortionByCarbs, maxPortionBySugars)));
    if (target < currentPortion) {
      recommendedPortion = Math.round(target / 5) * 5 || target;
    }
  }

  const sugarSentence = ev.sugars !== null
    ? `Una porzione da ${currentPortion} g/ml copre il <b>${sugarPct}%</b> del limite giornaliero di zuccheri (${DAILY_SUGAR_LIMIT_G} g).`
    : "Zuccheri non indicati in tabella: verifica l'etichetta sulla confezione.";

  const portionSentence = recommendedPortion < currentPortion
    ? `Porzione suggerita per moderare il carico glicemico: <b>${recommendedPortion} g/ml</b> (invece di ${currentPortion} g/ml).`
    : `La porzione attuale da <b>${currentPortion} g/ml</b> ha un carico glicemico gestibile.`;

  const therapyNote = "In presenza di terapia con Metformina e Rosuvastatina, privilegia alimenti con fibre, grassi monoinsaturi (olio EVO) e pochi zuccheri semplici, confrontando sempre con il medico eventuali variazioni cliniche o alimentari.";

  return {
    sugarPct,
    recommendedPortion,
    sugarSentence,
    portionSentence,
    therapyNote
  };
}

function buildTailoredProductPlan(p, ev, portion) {
  const cat = detectProductCategoryKey(p);
  const rawName = (p?.product_name_it || p?.product_name || "questo prodotto").trim();
  const shortName = rawName.length > 42 ? rawName.slice(0, 40) + "…" : rawName;

  const isHighCarb = ev.pCarbs !== null && ev.pCarbs > 15;
  const isHighSugar = ev.pSugars !== null && ev.pSugars > 6;
  const isLowProtein = ev.pProtein === null || ev.pProtein < 7;
  const isLowFiber = ev.pFiber === null || ev.pFiber < 3;
  const isHighSatFat = ev.pSat !== null && ev.pSat > 2.5;

  let bestTiming = "";
  if (cat === "alcohol") {
    bestTiming = "Da evitare o limitare fortemente: l'alcol ostacola il metabolismo epatico dei grassi e può alterare la glicemia.";
  } else if (cat === "yogurt") {
    bestTiming = isHighSugar
      ? "Colazione (con fibre e frutta secca) o a fine pasto: meglio evitare zuccheri aggiunti isolati fuori pasto."
      : "Colazione o spuntino: proteine e fermenti aiutano la sazietà senza picchi glicemici.";
  } else if (cat === "cereals" || cat === "biscuits") {
    bestTiming = "Colazione, accompagnato da una base proteica (yogurt greco bianco o ricotta) e fibre: meglio evitarlo la sera.";
  } else if (cat === "pasta" || cat === "rice") {
    bestTiming = "Preferibilmente a pranzo, abbinato a verdure e fonte proteica; a cena meglio porzioni contenute e più verdure.";
  } else if (cat === "bread" || cat === "crackers") {
    bestTiming = "Ai pasti principali in porzione controllata, mai da solo come spuntino ad alto carico di carboidrati.";
  } else if (cat === "cheese" || cat === "cured_meats" || cat === "fish") {
    bestTiming = "Pranzo o cena come secondo piatto o componente proteico del pasto.";
  } else if (cat === "drinks") {
    bestTiming = "In qualsiasi momento della giornata se senza zuccheri; se zuccherato, solo in piccola quantità durante un pasto.";
  } else {
    bestTiming = (isHighCarb || isHighSugar)
      ? "Preferibilmente a pranzo o a fine pasto dopo verdure e proteine."
      : "Adatto a pranzo o cena all'interno di un pasto bilanciato.";
  }

  const pairingSteps = [];
  if (cat === "alcohol") {
    pairingSteps.push("Se consumato occasionalmente, non farlo mai a stomaco vuoto e accompagna con acqua e verdure.");
  } else if (cat === "yogurt") {
    pairingSteps.push("Aggiungi semi di chia o lino macinati e 3 noci o mandorle al naturale per fibre e grassi buoni.");
    pairingSteps.push(isHighSugar ? "Evita miele o marmellata aggiuntiva." : "Puoi aggiungere cannella o frutti di bosco freschi.");
  } else if (cat === "pasta" || cat === "rice" || cat === "bread" || cat === "crackers") {
    pairingSteps.push("Inizia il pasto con verdure ricche di fibre (finocchi, insalata, zucchine o broccoli).");
    if (isLowProtein) {
      pairingSteps.push("Affianca una quota proteica (pesce, uova, legumi o carni magre) e un filo d'olio extravergine d'oliva.");
    }
  } else if (cat === "cheese" || cat === "cured_meats") {
    pairingSteps.push("Abbina verdure fresche o amare (finocchi, radicchio, rucola) senza aggiungere altri grassi o sale.");
  } else if (cat === "fish") {
    pairingSteps.push("Abbina verdure di stagione, limone o aceto e olio extravergine d'oliva senza aggiungere altro sale.");
  } else {
    if (isHighCarb || isHighSugar) pairingSteps.push("Abbina verdure fibrose e una fonte proteica per rallentare l'assorbimento.");
    if (isLowFiber) pairingSteps.push("Aggiungi fibre tramite verdure o semi oleosi.");
    if (isHighSatFat) pairingSteps.push("Limita altri grassi saturi nello stesso pasto.");
    if (!pairingSteps.length) pairingSteps.push("Abbina verdure fresche e olio extravergine d'oliva.");
  }

  const recipesByCat = {
    alcohol: {
      title: `Alternativa leggera a "${shortName}" (2 min)`,
      steps: `Prepara acqua frizzante ben fredda con succo di limone, foglie di menta o fettine di cetriolo e zenzero.`
    },
    yogurt: {
      title: `Coppa bilanciata con "${shortName}" (5 min)`,
      steps: `Versa ${portion} g di "${shortName}" con 1 cucchiaino di semi di chia o lino, 3 noci tritate e cannella.`
    },
    pasta: {
      title: `Piatto unico con "${shortName}" (14 min)`,
      steps: `Inizia con verdura fresca, cuoci "${shortName}" al dente e unisci tonno o sgombro al naturale, verdure e 1 cucchiaio di olio EVO.`
    },
    rice: {
      title: `Padellata con "${shortName}" e verdure (15 min)`,
      steps: `Salta zucchine e una fonte proteica (gamberetti, pollo o legumi) con olio EVO, poi unisci "${shortName}" e verdure a foglia.`
    },
    bread: {
      title: `Piatto con "${shortName}" (8 min)`,
      steps: `Tosta "${shortName}", abbina ricotta o hummus e accompagna con verdure fresche e 1 cucchiaino di olio EVO.`
    },
    crackers: {
      title: `Spuntino o piatto leggero con "${shortName}" (6 min)`,
      steps: `Abbina "${shortName}" a fiocchi di latte o bresaola e verdure croccanti condite con limone e olio EVO.`
    },
    biscuits: {
      title: `Colazione bilanciata con "${shortName}" (4 min)`,
      steps: `Sbriciola 1–2 pezzi di "${shortName}" su yogurt greco bianco al naturale con mandorle e cannella.`
    },
    fish: {
      title: `Piatto rapido con "${shortName}" (12 min)`,
      steps: `Unisci "${shortName}" a ceci o fagiolini, pomodorini, prezzemolo, limone e olio EVO a crudo.`
    },
    general: {
      title: `Piatto bilanciato con "${shortName}" (15 min)`,
      steps: `Abbina "${shortName}" a verdure cotte o crude, una fonte proteica magra o legumi e olio extravergine d'oliva.`
    }
  };

  return {
    bestTiming,
    pairingSteps,
    recipe: recipesByCat[cat] || recipesByCat.general
  };
}

function computeMeritScore({ carbs, sugars, fiber, sat, salt, pCarbs, pSugars, pFiber, pSat, pSalt, highRiskAdd, additivesCount, isSimpleFood, hasKnownAlcohol }) {
  let score = 75;

  if (hasKnownAlcohol) score -= 35;

  if (pSugars !== null) {
    if (pSugars > 12) score -= 24;
    else if (pSugars > 7) score -= 15;
    else if (pSugars > 4) score -= 7;
    else if (pSugars <= 1.5) score += 6;
  } else if (sugars !== null && sugars > 12) {
    score -= 15;
  }

  if (pCarbs !== null) {
    if (pCarbs > 25) score -= 18;
    else if (pCarbs > 15) score -= 11;
    else if (pCarbs > 8) score -= 5;
    else if (pCarbs <= 4) score += 5;
  }

  if (pSat !== null) {
    if (pSat > 5) score -= 20;
    else if (pSat > 2.5) score -= 11;
    else if (pSat > 1.2) score -= 4;
    else if (pSat <= 0.6) score += 4;
  } else if (sat !== null && sat > 6) {
    score -= 12;
  }

  if (pFiber !== null && pFiber >= 3) {
    score += Math.min(12, Math.round(pFiber * 2));
  } else if (fiber !== null && fiber >= 5) {
    score += 5;
  }

  if (pSalt !== null) {
    if (pSalt > 1.5) score -= 14;
    else if (pSalt > 0.7) score -= 7;
    else if (pSalt <= 0.2) score += 3;
  } else if (salt !== null && salt > 2.0) {
    score -= 8;
  }

  if (highRiskAdd > 0) score -= highRiskAdd * 15;
  if (additivesCount >= 4) score -= 6;

  if (isSimpleFood && !hasKnownAlcohol && score < 70) {
    score = 74;
  }

  return Math.max(0, Math.min(100, Math.round(score)));
}
