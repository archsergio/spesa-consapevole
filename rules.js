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

// Limite giornaliero prudenziale zuccheri liberi/semplici (OMS: 25 g/die)
const DAILY_SUGAR_LIMIT_G = 25;

// Rilevamento categoria prodotto per alternative e consigli a casa
function detectProductCategoryKey(p) {
  const cats = Array.isArray(p?.categories_tags) ? p.categories_tags.join(" ") : "";
  const text = `${cats} ${p?.product_name_it || ""} ${p?.product_name || ""}`.toLowerCase().replace(/_/g, "-");

  if (/(cracker|grissini|taralli|gallette|fette-biscottate|breadstick|rusk|crostini)/i.test(text)) return "crackers";
  if (/(biscuit|biscotti|frollini|wafer|merendine|brioche|croissant|cake|torta|dolci|pastry)/i.test(text)) return "biscuits";
  if (/(pasta|spaghetti|penne|fusilli|rigatoni|tagliatelle|lasagne|gnocchi)/i.test(text)) return "pasta";
  if (/(rice|riso|risotto|basmati|carnaroli|arborio)/i.test(text)) return "rice";
  if (/(bread|pane|panbauletto|pancarre|piadina|focaccia|sandwich)/i.test(text)) return "bread";
  if (/(breakfast-cereals|cereali|muesli|granola|corn-flakes|avena|porridge)/i.test(text)) return "cereals";
  if (/(yogurt|kefir|dessert-lattiero|budino)/i.test(text)) return "yogurt";
  if (/(juice|succo|nettare|soda|cola|bibita|tea|te-freddo|bevanda|drink|energy-drink)/i.test(text)) return "drinks";
  if (/(sauce|sugo|pesto|condimento|maionese|ketchup|ragu)/i.test(text)) return "sauces";
  if (/(ham|prosciutto|salame|mortadella|wurstel|pancetta|affettati|salumi|bacon)/i.test(text)) return "cured_meats";
  if (/(cheese|formaggio|mozzarella|gorgonzola|scamorza|fontina|brie|cheddar)/i.test(text)) return "cheese";
  if (/(chocolate|cioccolato|crema-spalmabile|nutella|cacao)/i.test(text)) return "chocolate";
  return "general";
}

// Alternative reperibili nei supermercati italiani (paracadute curato + affiancamento ricerca live)
const ITALIAN_SUPERMARKET_ALTERNATIVES = {
  crackers: [
    { name: "Cracker integrali ai semi di lino e girasole (es. Misura Fibrextra / Wasa Integrali)", benefit: "Metà impatto glicemico grazie alle fibre e ai grassi buoni dei semi." },
    { name: "Gallette di lenticchie rosse o ceci 100% legumi (es. Fiorentini / Riseria)", benefit: "Più proteine vegetali, zero farine raffinate e sazietà prolungata." },
    { name: "Pane di segale integrale a fette sottili (tipo Pema)", benefit: "Rilascio lento degli zuccheri e basso carico glicemico." }
  ],
  biscuits: [
    { name: "Biscotti ai fiocchi d'avena senza zuccheri aggiunti (es. Misura Privolat / Gullón Zero)", benefit: "Evita il picco di zuccheri semplici e apporta beta-glucani dell'avena." },
    { name: "Frollini integrali con olio extravergine d'oliva e pochi zuccheri (< 12g/100g)", benefit: "Sostituisce grassi raffinati/palma con EVO amico del fegato." },
    { name: "Yogurt greco bianco 0-2% + 10g cioccolato fondente 85% e 3 noci", benefit: "Alternativa dolce e appagante senza farine raffinate." }
  ],
  pasta: [
    { name: "Pasta 100% integrale trafilata al bronzo (es. Barilla Integrale / De Cecco / Rummo)", benefit: "Più del doppio delle fibre: rallenta l'assorbimento del glucosio." },
    { name: "Pasta di legumi 100% (ceci, lenticchie rosse o piselli)", benefit: "Circa 40% di carboidrati in meno e 20g di proteine per 100g." },
    { name: "Pasta di farro integrale o grano saraceno", benefit: "Indice glicemico più contenuto e ottima tenuta al dente." }
  ],
  rice: [
    { name: "Riso Basmati integrale o Riso Venere / Rosso integrale", benefit: "Indice glicemico nettamente più basso rispetto al riso bianco brillato." },
    { name: "Orzo perlato/decorticato o Farro integrale in chicchi", benefit: "Ricchi di fibre solubili che modulano la risposta insulinica." },
    { name: "Mix cereali e legumi pronti al vapore senza salse (es. Pedon / Valfrutta)", benefit: "Già bilanciato con proteine vegetali e zero zuccheri nascosti." }
  ],
  bread: [
    { name: "Pane 100% integrale a lievitazione naturale (pasta madre)", benefit: "La fermentazione acida riduce la risposta glicemica post-pasto." },
    { name: "Pane di segale integrale o ai cereali e semi oleosi", benefit: "Fibre elevate e minor carico glicemico a parità di fetta." },
    { name: "Piadina integrale con olio extravergine d'oliva (senza strutto né palma)", benefit: "Elimina grassi saturi animali/tropicali preservando il gusto." }
  ],
  cereals: [
    { name: "Fiocchi d'avena integrali al naturale (senza zuccheri aggiunti)", benefit: "Beta-glucani utili sia per la glicemia sia per il colesterolo LDL." },
    { name: "Muesli croccante senza zuccheri aggiunti con frutta secca", benefit: "Niente sciroppo di glucosio-fruttosio né grassi vegetali raffinati." },
    { name: "Crusca d'avena o bastoncini integrali di frumento ad alto contenuto di fibre", benefit: "Fino a 15-25g di fibre per 100g per frenare il picco glicemico." }
  ],
  yogurt: [
    { name: "Yogurt greco bianco intero o 2% senza zuccheri (es. Fage Total / Mevgal)", benefit: "Solo zuccheri naturali del latte (~3-4g) e 9-10g di proteine sazianti." },
    { name: "Kefir bianco al naturale senza zuccheri aggiunti", benefit: "Probiotici utili all'asse intestino-fegato senza fruttosio aggiunto." },
    { name: "Skyr bianco naturale + cannella e frutti di bosco freschi", benefit: "Cremoso come un dessert ma a bassissimo impatto insulinico." }
  ],
  drinks: [
    { name: "Acqua frizzante con succo di limone fresco o fettine di zenzero/cetriolo", benefit: "Zero zuccheri e zero fruttosio liquido diretto al fegato." },
    { name: "Infuso freddo o tè verde non zuccherato (es. San Benedetto Zero / infusi in bustina)", benefit: "Polifenoli antiossidanti senza carico glicemico." },
    { name: "Acqua tonica Zero / bibita senza zuccheri né sciroppo di fruttosio", benefit: "Elimina i 20-35g di zuccheri liberi per lattina." }
  ],
  sauces: [
    { name: "Passata rustica di pomodoro 100% italiano (senza zuccheri aggiunti)", benefit: "Solo pomodoro e un pizzico di sale, da condire a crudo con olio EVO." },
    { name: "Pesto genovese con olio extravergine d'oliva (senza olio di girasole/palma)", benefit: "Grassi monoinsaturi buoni al posto degli oli vegetali raffinati." },
    { name: "Hummus di ceci classico al naturale", benefit: "Condimento cremoso ricco di fibre e proteine vegetali." }
  ],
  cured_meats: [
    { name: "Bresaola della Valtellina IGP o Carpaccio di manzo magro", benefit: "Pochissimi grassi saturi (< 1g) e alto apporto proteico." },
    { name: "Fesa di tacchino o petto di pollo arrosto al forno (senza polifosfati/zuccheri)", benefit: "Leggero per il fegato e povero di grassi saturi." },
    { name: "Sgombro o filetti di tonno al naturale / in olio extravergine d'oliva", benefit: "Apporta Omega-3 antinfiammatori amici di fegato e cuore." }
  ],
  cheese: [
    { name: "Ricotta vaccina fresca o Fiocchi di latte magri", benefit: "Basso contenuto di grassi saturi e sale rispetto ai formaggi stagionati." },
    { name: "Primo sale fresco o Mozzarella light di qualità", benefit: "Porzione più leggera per il profilo lipidico." },
    { name: "Caprino fresco spalmabile", benefit: "Ottima cremosità con minor impatto di grassi saturi." }
  ],
  chocolate: [
    { name: "Cioccolato fondente extra 85% - 90% cacao", benefit: "Meno di 15g di zuccheri per 100g e ricco di polifenoli protettivi." },
    { name: "Crema 100% nocciole o 100% mandorle tostate senza zuccheri né oli aggiunti", benefit: "Solo grassi monoinsaturi naturali della frutta secca." },
    { name: "Cacao amaro in polvere stemperato in yogurt greco", benefit: "Gusto intenso di cioccolato senza carico glicemico." }
  ],
  general: [
    { name: "Versione integrale o senza zuccheri aggiunti della stessa linea", benefit: "Riduce zuccheri liberi e picco insulinico." },
    { name: "Alimento fresco non ultra-processato (NOVA 1-2) con lista ingredienti corta", benefit: "Evita emulsionanti, sciroppi e grassi raffinati." }
  ]
};

// Spie specifiche su ingredienti (Fruttosio/Sciroppi, Grassi infiammatori, Farine raffinate, Terapia)
function analyzeIngredientRedFlags(p, ev) {
  const rawIng = `${p?.ingredients_text_it || ""} ${p?.ingredients_text || ""}`.toLowerCase();
  const flags = [];

  // 1. Spia Fruttosio libero e sciroppi (fegato grasso / MASLD)
  const fructoseMatch = rawIng.match(/(sciroppo di glucosio[- ]fruttosio|sciroppo di fruttosio|fruttosio|sciroppo d['’]agave|agave|succo d['’]uva concentrato|succo di mela concentrato|sciroppo di mais|zucchero invertito|destrosio|maltosio)/i);
  if (fructoseMatch) {
    flags.push({
      level: "red",
      title: "Spia Fegato: Fruttosio libero / Sciroppi",
      detail: `Rilevato "${fructoseMatch[0]}": gli zuccheri liquidi e il fruttosio libero vengono metabolizzati direttamente dal fegato favorendo l'accumulo di grasso.`
    });
  }

  // 2. Spia Grassi infiammatori (palma, idrogenati, saturi alti)
  const fatMatch = rawIng.match(/(olio di palma|olio di palmisto|grassi idrogenati|parzialmente idrogenati|grasso vegetale raffinato|margarina|strutto)/i);
  if (fatMatch || (ev.pSat !== null && ev.pSat > 3.5)) {
    const why = fatMatch
      ? `Rilevato "${fatMatch[0]}"`
      : `Grassi saturi elevati (${ev.pSat.toFixed(1)} g nella porzione)`;
    flags.push({
      level: "red",
      title: "Spia Grassi Infiammatori & Colesterolo",
      detail: `${why}: sfavorevole per la steatosi epatica e contrasta il lavoro della Rosuvastatina sul profilo lipidico.`
    });
  }

  // 3. Spia Farine ultra-raffinate senza fibre
  const refinedFlourMatch = rawIng.match(/(farina di frumento tipo 00|farina di grano tenero tipo 00|farina 00|farina di frumento tipo 0|farina di grano tenero tipo 0|farina raffinata|amido modificato|fecola)/i);
  const lowFiber = ev.fiber === null || ev.fiber < 3.5;
  if (refinedFlourMatch && lowFiber) {
    flags.push({
      level: "orange",
      title: "Spia Picco Glicemico: Farina raffinata povera di fibre",
      detail: `Contiene "${refinedFlourMatch[0]}" con poche fibre (${ev.fiber !== null ? ev.fiber.toFixed(1) + " g/100g" : "n.d."}): assorbimento rapido del glucosio.`
    });
  }

  // 4. Spia Sodio / Sale
  if (ev.pSalt !== null && ev.pSalt >= 0.6) {
    flags.push({
      level: ev.pSalt >= 1.2 ? "red" : "orange",
      title: "Spia Sodio / Sale elevato",
      detail: `Una porzione apporta ${ev.pSalt.toFixed(2)} g di sale: bilancia il resto della giornata con verdure fresche e acqua.`
    });
  }

  // 5. Nota Pompelmo / Alcol per terapia (Rosuvastatina + Metformina)
  if (/(pompelmo|grapefruit)/i.test(rawIng)) {
    flags.push({
      level: "orange",
      title: "Nota Terapia: Pompelmo rilevato",
      detail: "Verifica eventuali avvertenze sulle interazioni tra agrumi/pompelmo e farmaci per il colesterolo."
    });
  }

  return flags;
}

// Calcolo porzione consigliata + % sul limite giornaliero zuccheri (25g)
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
    ? `Una porzione da ${currentPortion} g/ml copre il <b>${sugarPct}%</b> del limite giornaliero prudenziale di zuccheri (${DAILY_SUGAR_LIMIT_G} g).`
    : "Zuccheri non dichiarati in tabella: controlla gli ingredienti.";

  const portionSentence = recommendedPortion < currentPortion
    ? `Porzione consigliata per tenere basso il carico glicemico: <b>${recommendedPortion} g/ml</b> (invece di ${currentPortion} g/ml).`
    : `La porzione attuale da <b>${currentPortion} g/ml</b> rientra in un carico glicemico gestibile.`;

  let therapyNote = "Con Metformina e Rosuvastatina conviene abbinare sempre fibre vegetali, preferire grassi monoinsaturi (olio EVO) ed evitare alcol e zuccheri liberi.";
  if (ev.hasKnownAlcohol || ev.missingAlcoholOnAlcoholic) {
    therapyNote = "Attenzione con Metformina e fegato grasso: l'alcol aumenta lo stress epatico e il rischio di alterazioni glicemiche.";
  } else if (ev.diabetes.color === "red") {
    therapyNote = "Carico di zuccheri/carboidrati alto: se lo consumi, fallo a fine pasto dopo verdure e proteine per evitare sbalzi glicemici.";
  }

  return {
    sugarPct,
    recommendedPortion,
    sugarSentence,
    portionSentence,
    therapyNote
  };
}

// Guida anti-picco per prodotti Arancioni/Gialli + Ricette veloci da 15 minuti
function buildHomeMealAndRecipes(p, ev) {
  const cat = detectProductCategoryKey(p);

  const mealGuides = {
    pasta: {
      howToEat: "1) Inizia con una ciotola di finocchi crudi, insalata mista o zucchine trifolate (le fibre creano una rete rallentante nello stomaco). 2) Cuoci la pasta al dente (mai scotta) e condiscila con 1 cucchiaio di olio extravergine d'oliva a crudo + una fonte proteica (tonno al naturale, sgombro, pollo a straccetti o ceci). 3) Evita pane o frutta dolce nello stesso pasto.",
      recipes: [
        {
          title: "Pasta al dente con broccoli, acciughe e mandorle tostate (14 min)",
          desc: "Sbollenta le cimette di broccoli nella stessa acqua della pasta, salta con aglio, olio EVO, 2 filetti di acciuga e 15g di mandorle a lamelle per aggiungere grassi buoni e proteine."
        },
        {
          title: "Spaghetti integrali con crema di ceci al rosmarino e sgombro (12 min)",
          desc: "Frulla 100g di ceci precotti con olio EVO, limone e acqua di cottura; manteca la pasta al dente e completa con filetti di sgombro al naturale."
        }
      ]
    },
    rice: {
      howToEat: "1) Mangia prima una porzione abbondante di verdura amara o croccante (radicchio, rughetta, finocchi). 2) Se puoi, raffredda il riso cotto e saltalo brevemente: aumenta l'amido resistente che alza meno l'insulina. 3) Abbina sempre uova, pesce, pollo o legumi e un filo d'olio EVO.",
      recipes: [
        {
          title: "Riso saltato veloce con zucchine, gamberetti e zenzero (15 min)",
          desc: "Salta zucchine a julienne e gamberetti in padella antiaderente con olio EVO e zenzero fresco, poi unisci il riso già lessato per 2 minuti."
        },
        {
          title: "Insalata tiepida di riso con lenticchie, rucola, feta e limone (10 min)",
          desc: "Unisci riso e lenticchie già pronte al vapore, abbondante rucola fresca, 40g di feta o fiocchi di latte, scorza di limone e olio EVO."
        }
      ]
    },
    bread: {
      howToEat: "Non mangiare mai il pane da solo a stomaco vuoto: abbinalo sempre a una quota proteica e grassa (ricotta, uova, bresaola, avocado o olio EVO) e accompagna con pomodorini o cetrioli.",
      recipes: [
        {
          title: "Bruschetta proteica con ricotta, pomodorini, origano e olio EVO (8 min)",
          desc: "Tosta 1-2 fette sottili di pane integrale, spalma ricotta vaccina fresca, aggiungi pomodorini conditi con olio EVO e origano."
        },
        {
          title: "Toast aperto con uova strapazzate morbide e spinacino fresco (10 min)",
          desc: "Cuoci 2 uova strapazzate a fuoco dolce con un filo d'olio EVO, servile sul pane tostato sopra un letto di spinacini crudi."
        }
      ]
    },
    crackers: {
      howToEat: "Usa i cracker come accompagnamento a un pasto completo, mai come spezzafame isolato: abbinali a hummus, fiocchi di latte, bresaola o una ciotola di finocchi.",
      recipes: [
        {
          title: "Piatto unico freddo: fiocchi di latte, finocchi al limone e 3 cracker (6 min)",
          desc: "Affetta sottilmente 1 finocchio fresco con olio EVO e pepe, affianca 150g di fiocchi di latte e 3 cracker integrali."
        },
        {
          title: "Dip veloce di hummus di ceci e bastoncini di sedano e carota (7 min)",
          desc: "Frulla ceci precotti con olio EVO, limone e cumino; accompagna con verdure croccanti e 2-3 cracker."
        }
      ]
    },
    biscuits: {
      howToEat: "Se li consumi a colazione, riduci la quantità a 2-3 pezzi e abbinali subito a proteine e grassi (yogurt greco bianco o una manciata di mandorle/noci) per frenare il picco mattutino.",
      recipes: [
        {
          title: "Coppa colazione anti-picco: yogurt greco, noci e 2 biscotti sbriciolati (4 min)",
          desc: "Usa 150g di yogurt greco bianco al naturale come base proteica, aggiungi cannella, 3 noci e 2 biscotti sbriciolati sopra."
        },
        {
          title: "Ricotta montata al cacao amaro e scorza d'arancia (5 min)",
          desc: "Lavora 120g di ricotta vaccina con 1 cucchiaino di cacao amaro e scorza d'arancia grattugiata: dolce cremoso senza farine."
        }
      ]
    },
    general: {
      howToEat: "Regola pratica del piatto bilanciato: inizia sempre dalle verdure (fibre), prosegui con proteine e grassi buoni (olio EVO, pesce, uova, legumi, carne bianca) e lascia i carboidrati per ultimi in porzione controllata.",
      recipes: [
        {
          title: "Padellata mediterranea di salmone o sgombro, pomodorini e olive (15 min)",
          desc: "Cuoci in padella filetti di pesce azzurro con pomodorini datterini, capperi, olive taggiasche e olio EVO a crudo."
        },
        {
          title: "Frittata morbida alle erbe con zucchine e insalata croccante (12 min)",
          desc: "Sbatti 2 uova con zucchine grattugiate ed erba cipollina, cuoci con poco olio EVO e servi con insalata mista."
        }
      ]
    }
  };

  return mealGuides[cat] || mealGuides.general;
}
