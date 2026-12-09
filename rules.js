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

function detectProductCategoryKey(p) {
  const cats = Array.isArray(p?.categories_tags) ? p.categories_tags.join(" ") : "";
  const text = `${cats} ${p?.product_name_it || ""} ${p?.product_name || ""}`.toLowerCase().replace(/_/g, "-");

  if (/(cracker|grissini|taralli|gallette|fette-biscottate|breadstick|rusk|crostini)/i.test(text)) return "crackers";
  if (/(biscuit|biscotti|frollini|wafer|merendine|brioche|croissant|cake|torta|dolci|pastry)/i.test(text)) return "biscuits";
  if (/(pasta|spaghetti|penne|fusilli|rigatoni|tagliatelle|lasagne|gnocchi)/i.test(text)) return "pasta";
  if (/(rice|riso|risotto|basmati|carnaroli|arborio)/i.test(text)) return "rice";
  if (/(bread|pane|panbauletto|pancarre|piadina|focaccia|sandwich)/i.test(text)) return "bread";
  if (/(breakfast-cereals|cereali|muesli|granola|corn-flakes|avena|porridge)/i.test(text)) return "cereals";
  if (/(yogurt|kefir|skyr|dessert-lattiero|budino)/i.test(text)) return "yogurt";
  if (/(juice|succo|nettare|soda|cola|bibita|tea|te-freddo|bevanda|drink|energy-drink)/i.test(text)) return "drinks";
  if (/(sauce|sugo|pesto|condimento|maionese|ketchup|ragu)/i.test(text)) return "sauces";
  if (/(ham|prosciutto|salame|mortadella|wurstel|pancetta|affettati|salumi|bacon|bresaola)/i.test(text)) return "cured_meats";
  if (/(cheese|formaggio|mozzarella|gorgonzola|scamorza|fontina|brie|cheddar|ricotta)/i.test(text)) return "cheese";
  if (/(chocolate|cioccolato|crema-spalmabile|nutella|cacao)/i.test(text)) return "chocolate";
  if (/(fish|pesce|tonno|sgombro|salmone|merluzzo|sardine|alice|acciug)/i.test(text)) return "fish";
  if (/(legum|ceci|lenticchie|fagioli|piselli|lupini)/i.test(text)) return "legumes";
  return "general";
}

const ITALIAN_SUPERMARKET_ALTERNATIVES = {
  crackers: [
    { name: "Cracker integrali ai semi di lino e girasole (es. Misura Fibrextra / Wasa Integrali)", benefit: "Metà impatto glicemico grazie alle fibre e ai grassi buoni dei semi." },
    { name: "Gallette di lenticchie rosse o ceci 100% legumi (es. Fiorentini)", benefit: "Più proteine vegetali, zero farine raffinate e sazietà prolungata." },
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
    { name: "Crusca d'avena o bastoncini integrali ad alto contenuto di fibre", benefit: "Fino a 15-25g di fibre per 100g per frenare il picco glicemico." }
  ],
  yogurt: [
    { name: "Yogurt greco bianco intero o 2% senza zuccheri (es. Fage Total / Mevgal)", benefit: "Solo zuccheri naturali del latte (~3-4g) e 9-10g di proteine sazianti." },
    { name: "Kefir bianco al naturale senza zuccheri aggiunti", benefit: "Probiotici utili all'asse intestino-fegato senza fruttosio aggiunto." },
    { name: "Skyr bianco naturale + cannella e frutti di bosco freschi", benefit: "Cremoso come un dessert ma a bassissimo impatto insulinico." }
  ],
  drinks: [
    { name: "Acqua frizzante con succo di limone fresco o zenzero", benefit: "Zero zuccheri e zero fruttosio liquido diretto al fegato." },
    { name: "Infuso freddo o tè verde non zuccherato (es. San Benedetto Zero)", benefit: "Polifenoli antiossidanti senza carico glicemico." },
    { name: "Acqua tonica Zero / bibita senza zuccheri né sciroppo di fruttosio", benefit: "Elimina i 20-35g di zuccheri liberi per lattina." }
  ],
  sauces: [
    { name: "Passata rustica di pomodoro 100% italiano (senza zuccheri aggiunti)", benefit: "Solo pomodoro e un pizzico di sale, da condire a crudo con olio EVO." },
    { name: "Pesto genovese con olio extravergine d'oliva (senza olio di girasole/palma)", benefit: "Grassi monoinsaturi buoni al posto degli oli vegetali raffinati." },
    { name: "Hummus di ceci classico al naturale", benefit: "Condimento cremoso ricco di fibre e proteine vegetali." }
  ],
  cured_meats: [
    { name: "Bresaola della Valtellina IGP o Carpaccio di manzo magro", benefit: "Pochissimi grassi saturi (< 1g) e alto apporto proteico." },
    { name: "Fesa di tacchino o petto di pollo arrosto al forno (senza zuccheri aggiunti)", benefit: "Leggero per il fegato e povero di grassi saturi." },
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

function analyzeIngredientRedFlags(p, ev) {
  const rawIng = `${p?.ingredients_text_it || ""} ${p?.ingredients_text || ""}`.toLowerCase();
  const flags = [];

  const fructoseMatch = rawIng.match(/(sciroppo di glucosio[- ]fruttosio|sciroppo di fruttosio|fruttosio|sciroppo d['’]agave|agave|succo d['’]uva concentrato|succo di mela concentrato|sciroppo di mais|zucchero invertito|destrosio|maltosio)/i);
  if (fructoseMatch) {
    flags.push({
      level: "red",
      title: "Spia Fegato: Fruttosio libero / Sciroppi",
      detail: `Rilevato "${fructoseMatch[0]}": gli zuccheri liquidi e il fruttosio libero vengono metabolizzati direttamente dal fegato favorendo l'accumulo di grasso.`
    });
  }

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

  const refinedFlourMatch = rawIng.match(/(farina di frumento tipo 00|farina di grano tenero tipo 00|farina 00|farina di frumento tipo 0|farina di grano tenero tipo 0|farina raffinata|amido modificato|fecola)/i);
  const lowFiber = ev.fiber === null || ev.fiber < 3.5;
  if (refinedFlourMatch && lowFiber) {
    flags.push({
      level: "orange",
      title: "Spia Picco Glicemico: Farina raffinata povera di fibre",
      detail: `Contiene "${refinedFlourMatch[0]}" con poche fibre (${ev.fiber !== null ? ev.fiber.toFixed(1) + " g/100g" : "n.d."}): assorbimento rapido del glucosio.`
    });
  }

  if (ev.pSalt !== null && ev.pSalt >= 0.6) {
    flags.push({
      level: ev.pSalt >= 1.2 ? "red" : "orange",
      title: "Spia Sodio / Sale elevato",
      detail: `Una porzione apporta ${ev.pSalt.toFixed(2)} g di sale: bilancia il resto della giornata con verdure fresche e acqua.`
    });
  }

  if (/(pompelmo|grapefruit)/i.test(rawIng)) {
    flags.push({
      level: "orange",
      title: "Nota Terapia: Pompelmo rilevato",
      detail: "Verifica eventuali avvertenze sulle interazioni tra agrumi/pompelmo e farmaci per il colesterolo."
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

// Pianificazione mirata sul prodotto scansionato:
// 1) Momento migliore della giornata
// 2) Abbinamento calibrato sui suoi nutrienti reali
// 3) Ricetta rapida da 10-15 minuti che usa proprio quel prodotto
function buildTailoredProductPlan(p, ev, portion) {
  const cat = detectProductCategoryKey(p);
  const rawName = (p?.product_name_it || p?.product_name || "questo prodotto").trim();
  const shortName = rawName.length > 42 ? rawName.slice(0, 40) + "…" : rawName;

  const isHighCarb = ev.pCarbs !== null && ev.pCarbs > 15;
  const isHighSugar = ev.pSugars !== null && ev.pSugars > 6;
  const isLowProtein = ev.pProtein === null || ev.pProtein < 7;
  const isLowFiber = ev.pFiber === null || ev.pFiber < 3;
  const isHighSatFat = ev.pSat !== null && ev.pSat > 2.5;

  // --- A. MOMENTO IDEALE DELLA GIORNATA ---
  let bestTiming = "";
  if (cat === "yogurt") {
    bestTiming = isHighSugar
      ? "Colazione (abbinato a fibre/frutta secca) oppure subito dopo pranzo come dessert: evita di mangiarlo da solo a metà pomeriggio o prima di dormire perché contiene zuccheri semplici."
      : "Colazione o spuntino di metà mattina/pomeriggio: le proteine del latte siero/caseina e i fermenti lattici danno sazietà stabile senza alzare l'insulina.";
  } else if (cat === "cereals" || cat === "biscuits") {
    bestTiming = "Colazione, ma solo accompagnato da una base proteica (yogurt greco bianco o ricotta) e grassi buoni: mai da solo o a tarda sera.";
  } else if (cat === "pasta" || cat === "rice") {
    bestTiming = "Pranzo (fascia 12:30–14:30), quando la sensibilità all'insulina è fisiologicamente più alta rispetto alla cena; se lo mangi a cena, riduci la porzione a 50–60 g e raddoppia le verdure.";
  } else if (cat === "bread" || cat === "crackers") {
    bestTiming = "Pranzo o colazione salata al posto di altri carboidrati: evita di sgranocchiarlo fuori pasto a stomaco vuoto.";
  } else if (cat === "cheese" || cat === "cured_meats") {
    bestTiming = "Pranzo o cena come secondo piatto principale, evitando di sommarlo ad altri formaggi, salumi o piatti ricchi di grassi nello stesso pasto.";
  } else if (cat === "fish" || cat === "legumes") {
    bestTiming = "Pranzo o cena: ottimo anche la sera perché sazia a lungo senza provocare picchi glicemici notturni.";
  } else if (cat === "chocolate") {
    bestTiming = "Subito dopo pranzo (1–2 quadratini) o a merenda insieme a 3–4 mandorle: mai a stomaco vuoto.";
  } else if (cat === "drinks") {
    bestTiming = isHighSugar
      ? "Da evitare fuori pasto: se proprio la consumi, solo in piccola quantità durante un pasto completo ricco di fibre."
      : "In qualsiasi momento della giornata, ideale ai pasti o per idratarsi senza impatto glicemico.";
  } else {
    bestTiming = (isHighCarb || isHighSugar)
      ? "Preferibilmente a pranzo o a fine pasto dopo verdure e proteine, evitando il consumo isolato fuori pasto o tarda serata."
      : "Adatto sia a pranzo sia a cena come componente leggero del pasto.";
  }

  // --- B. ABBINAMENTO MIRATO SUI MACRO REALI DEL PRODOTTO ---
  const pairingSteps = [];
  if (cat === "yogurt") {
    pairingSteps.push("Aggiungi 1 cucchiaio raso di semi di chia o lino macinati + 3 noci o 6 mandorle per apportare fibre e grassi Omega-3/monoinsaturi che rallentano gli zuccheri del lattosio.");
    if (!isHighSugar) {
      pairingSteps.push("Per renderlo goloso senza zuccheri: spolverata di cannella (aiuta la sensibilità insulinica) e una manciata di mirtilli o lamponi freschi.");
    } else {
      pairingSteps.push("Dato che ha già zuccheri aggiunti, non aggiungere miele, marmellata o cereali dolci: usa solo frutta secca al naturale.");
    }
  } else if (cat === "pasta" || cat === "rice" || cat === "bread" || cat === "crackers") {
    pairingSteps.push("Prima del piatto: mangia una ciotola di finocchi crudi, insalata amara (radicchio/rucola) o zucchine grigliate per creare una barriera di fibre.");
    if (isLowProtein) {
      pairingSteps.push(`Questo prodotto ha poche proteine (${fmt(ev.pProtein)} nella porzione): affianca sempre 100–120 g di tonno/sgombro al naturale, petto di pollo, 2 uova o 80 g di legumi.`);
    }
    if (!isHighSatFat) {
      pairingSteps.push("Completa con 1 cucchiaio di olio extravergine d'oliva a crudo per abbassare ulteriormente l'indice glicemico del pasto.");
    }
  } else if (cat === "cheese" || cat === "cured_meats") {
    pairingSteps.push(`Apporta già grassi saturi (${fmt(ev.pSat)}) e sale (${fmt(ev.pSalt)}): non aggiungere burro, salse o altri formaggi, e accompagna con abbondanti verdure drenanti (finocchi, cetrioli, zucchine, insalata).`);
    pairingSteps.push("Se aggiungi carboidrati, limitati a una fetta sottile di pane integrale o di segale.");
  } else if (cat === "fish" || cat === "legumes") {
    pairingSteps.push("Base proteica già ottima per glicemia e fegato: abbinala a verdure di stagione (broccoli, spinaci, pomodorini) e un filo d'olio EVO.");
  } else {
    if (isHighCarb || isHighSugar) {
      pairingSteps.push("Bilancia i carboidrati affiancando prima verdure fibrose e una quota proteica (uova, pesce, yogurt greco, legumi o carne bianca).");
    }
    if (isLowFiber) {
      pairingSteps.push("Povero di fibre: aggiungi semi oleosi, ortaggi crudi o una porzione di legumi nel pasto.");
    }
    if (isHighSatFat) {
      pairingSteps.push("Ricco di grassi saturi: mantieni leggero il resto della giornata scegliendo condimenti solo a base di olio extravergine d'oliva a crudo.");
    }
    if (!pairingSteps.length) {
      pairingSteps.push("Profilo equilibrato: abbinalo a verdure fresche e olio extravergine d'oliva per un pasto completo.");
    }
  }

  // --- C. RICETTA MIRATA CON PROPRIO QUESTO PRODOTTO ---
  const recipesByCat = {
    yogurt: {
      title: `Coppa salvaspazio glicemico con "${shortName}" (5 min)`,
      steps: `Versa ${portion} g di "${shortName}" in una ciotola, incorpora 1 cucchiaino di semi di chia o lino, 3 noci spezzettate, un pizzico di cannella e 40 g di frutti di bosco freschi (oppure 10 g di cioccolato fondente 85% a scaglie).`
    },
    pasta: {
      title: `Piatto unico anti-picco con "${shortName}" (14 min)`,
      steps: `Inizia con una ciotola di finocchi affettati al limone. Cuoci ${Math.min(portion, 70)} g di "${shortName}" ben al dente insieme a cimette di broccoli o zucchine; scola e manteca in padella con 90 g di sgombro o tonno al naturale, scorza di limone e 1 cucchiaio di olio EVO a crudo.`
    },
    rice: {
      title: `Padellata bilanciata con "${shortName}" e verdure croccanti (15 min)`,
      steps: `Salta zucchine a julienne e gamberetti (o straccetti di pollo) con aglio, zenzero e olio EVO. Unisci ${Math.min(portion, 70)} g di "${shortName}" già lessato (meglio se raffreddato prima) per 2 minuti e servi con rucola fresca.`
    },
    bread: {
      title: `Bruschetta completa con "${shortName}" (8 min)`,
      steps: `Tosta 1–2 fette di "${shortName}", spalma 70 g di ricotta vaccina fresca (o hummus di ceci), aggiungi pomodorini a cubetti, origano, 1 cucchiaino di olio EVO e accompagna con insalata verde.`
    },
    crackers: {
      title: `Spuntino/pranzo veloce con "${shortName}" (6 min)`,
      steps: `Abbina ${Math.min(portion, 30)} g di "${shortName}" a 120 g di fiocchi di latte (oppure 50 g di bresaola) e 1 finocchio crudo condito con olio EVO e succo di limone.`
    },
    biscuits: {
      title: `Colazione bilanciata usando "${shortName}" (4 min)`,
      steps: `Sbriciola 2 pezzi di "${shortName}" sopra 150 g di yogurt greco bianco al naturale con 3 mandorle e cannella: trasformi un dolce isolato in una colazione proteica e saziante.`
    },
    cheese: {
      title: `Insalata tiepida bilanciata con "${shortName}" (10 min)`,
      steps: `Prepara una base abbondante di radicchio, rucola e finocchi, unisci ${Math.min(portion, 60)} g di "${shortName}" a cubetti, 4 noci e condisci solo con succo di limone e 1 cucchiaino di olio EVO (senza aggiungere sale).`
    },
    cured_meats: {
      title: `Piatto unico leggero con "${shortName}" (8 min)`,
      steps: `Disponi ${Math.min(portion, 60)} g di "${shortName}" su un letto di rucola e pomodorini, aggiungi scaglie sottili di finocchio, 1 cucchiaio di olio EVO e 1 fetta sottile di pane di segale integrale.`
    },
    fish: {
      title: `Piatto mediterraneo rapido con "${shortName}" (12 min)`,
      steps: `Unisci "${shortName}" a ceci precotti ben sciacquati, pomodorini datterini, cipolla rossa sottile, prezzemolo e 1 cucchiaio di olio EVO per un pasto ricco di Omega-3 e fibre.`
    },
    general: {
      title: `Piatto bilanciato con "${shortName}" (15 min)`,
      steps: `Accompagna la porzione consigliata di "${shortName}" con una padellata veloce di zucchine e spinaci all'olio EVO e una fonte proteica magra (2 uova strapazzate, pollo alla piastra o filetto di pesce azzurro).`
    }
  };

  return {
    bestTiming,
    pairingSteps,
    recipe: recipesByCat[cat] || recipesByCat.general
  };
}
