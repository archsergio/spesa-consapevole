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
  "Conserve e Piatti pronti",
  "Dolci, Snack e Colazione",
  "Bevande"
];

const PANTRY_ESSENTIALS = [
  {
    id: "p_pesce_azzurro",
    area: "1. Dispensa a lunga conservazione",
    name: "Pesce azzurro in conserva (al naturale o in olio extravergine d'oliva): sgombro, filetti di tonno, sardine e alici",
    note: "Sono la proteina più rapida in assoluto da unire a pasta, riso o insalate e forniscono Omega-3 antinfiammatori preziosi per il fegato."
  },
  {
    id: "p_legumi_vetro",
    area: "1. Dispensa a lunga conservazione",
    name: "Legumi già cotti in barattolo di vetro (ceci, lenticchie, fagioli cannellini e legumi misti)",
    note: "Basta sciacquarli bene sotto l'acqua corrente per eliminare il sodio in eccesso; in 2 minuti trasformano un carboidrato (pasta o riso) in un piatto completo e saziante."
  },
  {
    id: "p_semi_frutta_secca",
    area: "1. Dispensa a lunga conservazione",
    name: "Semi oleosi e frutta secca al naturale (non tostata/salata): noci, mandorle, semi di chia e semi di lino macinati",
    note: "Noci (ricche di Omega-3 vegetali), mandorle, semi di chia e semi di lino macinati. Un cucchiaino nello yogurt, nel kefir o sulle insalate abbassa subito l'indice glicemico."
  },
  {
    id: "p_cereali_intelligenti",
    area: "1. Dispensa a lunga conservazione",
    name: "Cereali e paste \"intelligenti\": fiocchi d'avena integrali al naturale, pasta 100% integrale trafilata al bronzo, pasta di legumi (lenticchie rosse o ceci), riso Basmati integrale o Venere, pane di segale integrale a fette sottili (tipo Pema)",
    note: "Fiocchi d'avena integrali al naturale (per i beta-glucani che aiutano su colesterolo LDL e glicemia), pasta 100% integrale trafilata al bronzo, pasta di legumi (lenticchie rosse o ceci), riso Basmati integrale o Venere, pane di segale integrale a fette sottili (tipo Pema)."
  },
  {
    id: "p_condimenti_spezie",
    area: "1. Dispensa a lunga conservazione",
    name: "Condimenti e spezie funzionali: olio extravergine d'oliva di qualità, aceto di mele o limoni, cacao amaro, cannella in polvere, curcuma, origano, rosmarino, prezzemolo, alloro, peperoncino, capperi e senape senza zuccheri",
    note: "Olio extravergine d'oliva di qualità (da usare preferibilmente a crudo), aceto di mele o limoni (l'acidità prima o durante il pasto riduce il picco glicemico), cacao amaro e cannella in polvere, curcuma, origano, rosmarino, prezzemolo, alloro, peperoncino, capperi dissalati e senape."
  },
  {
    id: "p_cioccolato_fondente",
    area: "1. Dispensa a lunga conservazione",
    name: "Cioccolato fondente extra 85%–90%",
    note: "Toglie la voglia di dolce a fine pasto con pochissimi zuccheri e tanti polifenoli."
  },
  {
    id: "f_verdure_barriera",
    area: "2. Frigorifero (la spesa fresca settimanale)",
    name: "Verdure \"barriera\" e ortaggi da pasto: finocchi, radicchio rosso, rucola, lattuga/insalata verde, spinacino fresco, zucchine, broccoli, carote, pomodorini, sedano, porri e cetrioli",
    note: "Finocchi (ottimi crudi a fettine prima di pasta o riso), radicchio rosso, rucola, lattuga, spinacino fresco, zucchine, broccoli, carote, pomodorini, sedano, porri e cetrioli. Creano una rete di fibre nello stomaco che rallenta l'ingresso del glucosio nel sangue."
  },
  {
    id: "f_frutta_porzionata",
    area: "2. Frigorifero (la spesa fresca settimanale)",
    name: "Frutta fresca a porzione controllata (con buccia ben lavata): mele o frutti di bosco",
    note: "Ideale in piccola quantità (es. 60–80 g di mela con la buccia o frutti di bosco) insieme a yogurt, kefir o frutta secca per moderare la risposta glicemica."
  },
  {
    id: "f_latticini_fermentati",
    area: "2. Frigorifero (la spesa fresca settimanale)",
    name: "Latticini proteici, fermentati e formaggi: yogurt greco bianco (0% o 2% senza zuccheri aggiunti), kefir bianco al naturale, latte parzialmente scremato, ricotta vaccina fresca, fiocchi di latte e grana/parmigiano a scaglie",
    note: "Yogurt greco bianco (0% o 2% senza zuccheri aggiunti), kefir bianco al naturale, latte parzialmente scremato, ricotta vaccina fresca, fiocchi di latte e poche scaglie di grana o parmigiano."
  },
  {
    id: "f_proteine_veloci",
    area: "2. Frigorifero (la spesa fresca settimanale)",
    name: "Proteine fresche veloci: uova, petto di pollo o tacchino a fette, fesa di tacchino arrosto, bresaola della Valtellina IGP",
    note: "Uova (si cuociono in 5 minuti), petto di pollo o tacchino a fette, fesa di tacchino arrosto, bresaola della Valtellina IGP (pochissimi grassi saturi per un pasto freddo lampo)."
  },
  {
    id: "z_verdure_freez",
    area: "3. Freezer (il paracadute salva-cena)",
    name: "Verdure già pulite al naturale: cimette di broccoli, spinaci in foglia, fagiolini, piselli e mix di verdure grigliate senza condimenti",
    note: "Cimette di broccoli, spinaci in foglia, fagiolini, piselli e mix di verdure grigliate senza condimenti."
  },
  {
    id: "z_pesce_freez",
    area: "3. Freezer (il paracadute salva-cena)",
    name: "Filetti di pesce al naturale: merluzzo, nasello o salmone in monoporzioni",
    note: "Merluzzo, nasello o salmone in monoporzioni pronte da passare in padella in 10 minuti."
  },
  {
    id: "z_pane_freez",
    area: "3. Freezer (il paracadute salva-cena)",
    name: "Pane integrale o di segale già affettato",
    note: "Congelato a fette singole, si tosta direttamente al bisogno senza sprechi e con un indice glicemico ancora più basso."
  }
];

const METABOLIC_RECIPES = [
  {
    id: "c_yogurt_avena_noci",
    title: "Yogurt greco bianco con fiocchi d'avena, noci e cannella",
    meal: "colazione",
    minutes: 5,
    tags: ["yogurt", "avena", "noci", "cannella"],
    ingredients: "150 g di yogurt greco bianco 0% o 2% senza zuccheri, 30 g di fiocchi d'avena integrali, 2 gherigli di noce, cannella in polvere.",
    steps: "Mescola lo yogurt con i fiocchi d'avena e la cannella, poi aggiungi le noci spezzettate.",
    metabolicNote: "Proteine e fibre solubili aiutano a mantenere stabile la glicemia del mattino."
  },
  {
    id: "c_pane_integrale_uovo",
    title: "Fetta di pane integrale o di segale con uovo sodo o alla coque",
    meal: "colazione",
    minutes: 8,
    tags: ["pane", "segale", "uova"],
    ingredients: "1 fetta di pane integrale o di segale tostato, 1 uovo, pepe nero o erbe aromatiche.",
    steps: "Cuoci l'uovo in acqua bollente per 6–8 minuti e accompagnalo con la fetta di pane tostato.",
    metabolicNote: "Colazione salata bilanciata, senza zuccheri semplici."
  },
  {
    id: "c_kefir_semi_mela",
    title: "Kefir bianco naturale con semi di lino e mezza mela con buccia",
    meal: "colazione",
    minutes: 5,
    tags: ["kefir", "semi", "mela", "frutta"],
    ingredients: "150–200 ml di kefir bianco al naturale, 1 cucchiaino di semi di lino macinati o chia, 60–80 g di mela a cubetti con la buccia.",
    steps: "Versa il kefir in una ciotola, unisci i cubetti di mela e i semi.",
    metabolicNote: "Porzione contenuta di frutta con buccia e fermenti lattici leggeri per il fegato."
  },
  {
    id: "c_ricotta_cacao_mandorle",
    title: "Crema di ricotta vaccina con cacao amaro e mandorle",
    meal: "colazione",
    minutes: 5,
    tags: ["ricotta", "cacao", "mandorle"],
    ingredients: "100 g di ricotta vaccina ben sgocciolata, 1 cucchiaino di cacao amaro, 5–6 mandorle tritate.",
    steps: "Lavora la ricotta a crema con il cacao amaro e completa con le mandorle.",
    metabolicNote: "Alternativa cremosa e saziante senza zuccheri aggiunti."
  },
  {
    id: "c_porridge_avena_acqua_latte",
    title: "Porridge veloce d'avena con cannella e 1 quadretto di fondente 85%",
    meal: "colazione",
    minutes: 7,
    tags: ["avena", "cannella", "cioccolato", "fondente"],
    ingredients: "35 g di fiocchi d'avena integrali, 120 ml di acqua o latte parzialmente scremato senza zuccheri, cannella, 10 g di cioccolato fondente 85%.",
    steps: "Sobbolli i fiocchi d'avena con il liquido e la cannella per 4–5 minuti fino a cremosità; unisci il fondente tritato fuori dal fuoco.",
    metabolicNote: "Beta-glucani utili per colesterolo e controllo glicemico, con pochissimo zucchero."
  },
  {
    id: "c_fiocchi_latte_pomodorini_origano",
    title: "Fiocchi di latte con pomodorini, origano e 1 fetta di segale",
    meal: "colazione",
    minutes: 5,
    tags: ["fiocchi", "pomodori", "origano", "segale", "pane"],
    ingredients: "100–120 g di fiocchi di latte magri, 5–6 pomodorini tagliati, origano secco, 1 cucchiaino di olio EVO, 1 fetta di segale.",
    steps: "Condisci i fiocchi di latte con pomodorini, origano e un filo d'olio EVO; gusta con la fetta di segale.",
    metabolicNote: "Buon apporto proteico e ridotto carico glicemico."
  },
  {
    id: "p_pasta_integrale_ceci_rosmarino",
    title: "Pasta integrale con ceci in barattolo e rosmarino",
    meal: "pranzo",
    minutes: 12,
    tags: ["pasta", "ceci", "legumi", "integrale"],
    ingredients: "60 g di pasta 100% integrale, 100 g di ceci cotti sciacquati e risciacquati, rosmarino, 1 cucchiaio raso di olio EVO.",
    steps: "Cuoci la pasta al dente, saltala brevemente con i ceci e il rosmarino e condisci a crudo con olio EVO.",
    metabolicNote: "L'abbinamento cereale integrale + legumi modera l'impatto glicemico del piatto."
  },
  {
    id: "p_riso_basmati_sgombro_zucchine",
    title: "Riso Basmati o Venere con sgombro e zucchine",
    meal: "pranzo",
    minutes: 14,
    tags: ["riso", "sgombro", "tonno", "pesce", "zucchine"],
    ingredients: "60 g di riso Basmati integrale o Venere, 1 scatoletta di sgombro al naturale o in olio EVO scolato, 150 g di zucchine, succo di limone, olio EVO.",
    steps: "Lessa il riso; nel frattempo rosola le zucchine in padella con poco olio, unisci lo sgombro sminuzzato e il riso scolato con una spruzzata di limone.",
    metabolicNote: "Omega-3 del pesce azzurro e porzione calibrata di riso."
  },
  {
    id: "p_insalata_tonno_fagioli_cipolla",
    title: "Insalatona di tonno al naturale, fagiolini o cannellini e lattuga",
    meal: "pranzo",
    minutes: 8,
    tags: ["tonno", "fagioli", "legumi", "insalata", "verdure"],
    ingredients: "1 scatoletta di tonno al naturale (o sgombro), 100 g di fagioli cannellini sciacquati o 150 g di fagiolini lessati, lattuga, aceto di mele o limone, 1 cucchiaio di olio EVO.",
    steps: "Riunisci in una ciotola la lattuga, i legumi e il tonno sgocciolato; condisci con olio EVO e limone o aceto di mele.",
    metabolicNote: "Pasto fresco, saziante e favorevole sia per la glicemia sia per il fegato."
  },
  {
    id: "p_pasta_lenticchie_broccoli",
    title: "Pasta di lenticchie rosse o integrale con broccoli",
    meal: "pranzo",
    minutes: 11,
    tags: ["pasta", "lenticchie", "legumi", "broccoli", "verdure"],
    ingredients: "65–70 g di pasta di lenticchie rosse (o pasta integrale), 150 g di cimette di broccoli, aglio, peperoncino, 1 cucchiaio raso di olio EVO.",
    steps: "Cuoci i broccoli e la pasta, scolali e condisci con olio EVO a crudo e aglio/peperoncino.",
    metabolicNote: "Ricco di fibre e proteine vegetali, utile per contenere i picchi glicemici."
  },
  {
    id: "p_petto_pollo_peperoni_carote",
    title: "Bocconcini di pollo o tacchino con carote e insalata mista",
    meal: "pranzo",
    minutes: 14,
    tags: ["pollo", "tacchino", "carote", "verdure", "insalata"],
    ingredients: "150 g di petto di pollo o tacchino a cubetti, 150 g di carote o verdure miste, 1 cucchiaio di olio EVO, erbe aromatiche, 1 fetta di pane integrale.",
    steps: "Rosola i bocconcini di carne con erbe aromatiche e un filo d'olio; accompagna con le verdure e una piccola porzione di pane integrale.",
    metabolicNote: "Proteine magre e verdure per un pranzo equilibrato senza appesantire il fegato."
  },
  {
    id: "p_zuppa_legumi_finocchi",
    title: "Zuppetta veloce di legumi misti con finocchi crudi a parte",
    meal: "pranzo",
    minutes: 10,
    tags: ["legumi", "ceci", "fagioli", "lenticchie", "finocchi"],
    ingredients: "150 g di legumi cotti pronti sciacquati, acqua o brodo vegetale leggero, alloro, 1 cucchiaio di olio EVO a crudo, 1 finocchio crudo a fettine.",
    steps: "Mangia prima qualche fettina di finocchio crudo, poi scalda i legumi con acqua o brodo leggero e alloro e completa con olio EVO a crudo.",
    metabolicNote: "Fibre abbondanti e indice glicemico contenuto."
  },
  {
    id: "s_merluzzo_pomodorini_olive",
    title: "Merluzzo o nasello in padella con pomodorini e capperi",
    meal: "cena",
    minutes: 12,
    tags: ["merluzzo", "nasello", "pesce", "pomodori", "capperi"],
    ingredients: "160–180 g di filetti di merluzzo o nasello, 150 g di pomodorini, 1 cucchiaino di capperi dissalati, origano, 1 cucchiaio di olio EVO.",
    steps: "Cuoci i pomodorini con origano e capperi per 5 minuti, aggiungi i filetti di pesce e prosegui coperto a fuoco dolce per altri 6–7 minuti; chiudi con olio EVO a crudo.",
    metabolicNote: "Cena leggera, proteica e a basso carico di carboidrati, ideale per la sera."
  },
  {
    id: "s_frittata_zucchine_spinaci",
    title: "Frittata al forno o in padella antiaderente con zucchine o spinaci",
    meal: "cena",
    minutes: 12,
    tags: ["uova", "zucchine", "spinaci", "verdure"],
    ingredients: "2 uova, 150 g di zucchine a dadini o spinaci già cotti, prezzemolo, 1 cucchiaio di olio EVO, insalata verde di contorno.",
    steps: "Cuoci brevemente le verdure in padella, versa le uova sbattute e lascia rapprendere a fuoco dolce con coperchio.",
    metabolicNote: "Buona sazietà serale con impatto glicemico molto contenuto."
  },
  {
    id: "s_salmone_broccoli_limone",
    title: "Trancio di salmone al naturale con broccoli e limone",
    meal: "cena",
    minutes: 12,
    tags: ["salmone", "pesce", "broccoli", "verdure"],
    ingredients: "140–150 g di salmone, 200 g di broccoli lessati o al vapore, succo di limone, 1 cucchiaino di olio EVO.",
    steps: "Cuoci il salmone in padella o al forno senza condimenti pesanti, servilo con i broccoli e condisci con limone e un filo d'olio.",
    metabolicNote: "Grassi insaturi Omega-3 utili per il fegato, senza eccesso di carboidrati a cena."
  },
  {
    id: "s_bresaola_finocchi_grana",
    title: "Bresaola con finocchi a fettine, limone e scaglie di grana",
    meal: "cena",
    minutes: 6,
    tags: ["bresaola", "finocchi", "verdure"],
    ingredients: "60–70 g di bresaola, 1–2 finocchi affettati sottili, 1 cucchiaio di olio EVO, succo di limone, 15 g di grana o parmigiano a scaglie.",
    steps: "Disponi i finocchi a fettine sul piatto, aggiungi la bresaola, le scaglie di formaggio, il limone e l'olio EVO.",
    metabolicNote: "Veloce, magro e con ridotto apporto di grassi saturi."
  },
  {
    id: "s_tacchino_fagiolini_senape",
    title: "Fesa di tacchino o pollo ai ferri con fagiolini",
    meal: "cena",
    minutes: 10,
    tags: ["tacchino", "pollo", "fagiolini", "verdure"],
    ingredients: "150 g di fesa di tacchino o petto di pollo, 200 g di fagiolini lessati, 1 cucchiaio di olio EVO, limone o senape senza zuccheri.",
    steps: "Cuoci la carne su piastra o padella antiaderente e servila con i fagiolini conditi con olio EVO e limone o senape.",
    metabolicNote: "Pasto serale essenziale, leggero per la digestione notturna e per il fegato."
  },
  {
    id: "s_vellutata_verdure_uovo_o_ricotta",
    title: "Vellutata di verdure con 1 uovo o 1 cucchiaio di ricotta",
    meal: "cena",
    minutes: 10,
    tags: ["verdure", "zucchine", "carote", "uova", "ricotta"],
    ingredients: "250 g di verdure miste (zucchine, carote, sedano, porri) già cotte o a pezzetti, 1 uovo (in camicia/sodo) o 60 g di ricotta, 1 cucchiaio di olio EVO.",
    steps: "Frulla le verdure con poco brodo caldo o acqua calda fino a ottenere una vellutata, unisci l'uovo o la ricotta e completa con un filo d'olio EVO.",
    metabolicNote: "Calda e avvolgente la sera, con fibre e una quota proteica equilibrata."
  }
];

const FRESH_PRODUCE_REFERENCE_100G = {
  funghi: {
    match: /\b(fungh[oi]|champignon|pleurotus|porcin[oi]|chiodin[oi]|finferl[oi]|gallinacc[ei]|poker\s+di\s+fungh[oi])\b/i,
    "energy-kcal_100g": 22,
    fat_100g: 0.2,
    "saturated-fat_100g": 0.0,
    carbohydrates_100g: 1.5,
    sugars_100g: 0.8,
    fiber_100g: 2.0,
    proteins_100g: 2.5,
    salt_100g: 0.0
  },
  castagne: {
    match: /\b(castagn[ae]|marron[ie]|caldarrost[ae])\b/i,
    "energy-kcal_100g": 180,
    fat_100g: 1.5,
    "saturated-fat_100g": 0.3,
    carbohydrates_100g: 36.5,
    sugars_100g: 6.5,
    fiber_100g: 4.7,
    proteins_100g: 2.9,
    salt_100g: 0.0
  },
  mele_granny: {
    match: /\b(granny\s*smith)\b/i,
    "energy-kcal_100g": 45,
    fat_100g: 0.1,
    "saturated-fat_100g": 0.0,
    carbohydrates_100g: 10.5,
    sugars_100g: 9.2,
    fiber_100g: 2.0,
    proteins_100g: 0.3,
    salt_100g: 0.0
  },
  mele_red: {
    match: /\b(red\s*delicious)\b/i,
    "energy-kcal_100g": 52,
    fat_100g: 0.2,
    "saturated-fat_100g": 0.0,
    carbohydrates_100g: 12.2,
    sugars_100g: 10.8,
    fiber_100g: 1.8,
    proteins_100g: 0.3,
    salt_100g: 0.0
  },
  mele: {
    match: /\b(mel[ae]|golden|fuji|gala|renett[ae]|stark|pink\s*lady)\b/i,
    "energy-kcal_100g": 48,
    fat_100g: 0.1,
    "saturated-fat_100g": 0.0,
    carbohydrates_100g: 11.4,
    sugars_100g: 10.1,
    fiber_100g: 1.8,
    proteins_100g: 0.3,
    salt_100g: 0.0
  },
  clementine: {
    match: /\b(clementin[ae]|mandaranc[ie]|mandarin[oi])\b/i,
    "energy-kcal_100g": 47,
    fat_100g: 0.2,
    "saturated-fat_100g": 0.0,
    carbohydrates_100g: 9.5,
    sugars_100g: 9.5,
    fiber_100g: 1.7,
    proteins_100g: 0.9,
    salt_100g: 0.0
  },
  arance: {
    match: /\b(aranc[ie]|tarocco|navel)\b/i,
    "energy-kcal_100g": 40,
    fat_100g: 0.2,
    "saturated-fat_100g": 0.0,
    carbohydrates_100g: 8.5,
    sugars_100g: 7.8,
    fiber_100g: 1.6,
    proteins_100g: 0.7,
    salt_100g: 0.0
  },
  pere: {
    match: /\b(per[ae]|abate|williams|kaiser|conference)\b/i,
    "energy-kcal_100g": 41,
    fat_100g: 0.1,
    "saturated-fat_100g": 0.0,
    carbohydrates_100g: 9.8,
    sugars_100g: 8.8,
    fiber_100g: 3.1,
    proteins_100g: 0.4,
    salt_100g: 0.0
  },
  banane_acerbe: {
    match: /\b(banan[ae].*(acerb[ae]|verd[ei])|(acerb[ae]|verd[ei]).*banan[ae])\b/i,
    "energy-kcal_100g": 72,
    fat_100g: 0.3,
    "saturated-fat_100g": 0.1,
    carbohydrates_100g: 16.5,
    sugars_100g: 8.5,
    fiber_100g: 2.2,
    proteins_100g: 1.2,
    salt_100g: 0.0
  },
  banane: {
    match: /\b(banan[ae])\b/i,
    "energy-kcal_100g": 76,
    fat_100g: 0.3,
    "saturated-fat_100g": 0.1,
    carbohydrates_100g: 17.5,
    sugars_100g: 12.7,
    fiber_100g: 1.8,
    proteins_100g: 1.2,
    salt_100g: 0.0
  },
  uva: {
    match: /\b(uv[ae]|uva\s*bianca|uva\s*nera|uva\s*rossa|vittoria|italia|red\s*globe)\b/i,
    "energy-kcal_100g": 61,
    fat_100g: 0.1,
    "saturated-fat_100g": 0.0,
    carbohydrates_100g: 15.6,
    sugars_100g: 15.6,
    fiber_100g: 1.5,
    proteins_100g: 0.5,
    salt_100g: 0.0
  },
  kiwi: {
    match: /\b(kiwi)\b/i,
    "energy-kcal_100g": 44,
    fat_100g: 0.6,
    "saturated-fat_100g": 0.0,
    carbohydrates_100g: 9.0,
    sugars_100g: 9.0,
    fiber_100g: 2.2,
    proteins_100g: 1.2,
    salt_100g: 0.0
  },
  fragole: {
    match: /\b(fragol[ae])\b/i,
    "energy-kcal_100g": 27,
    fat_100g: 0.4,
    "saturated-fat_100g": 0.0,
    carbohydrates_100g: 5.3,
    sugars_100g: 5.3,
    fiber_100g: 1.6,
    proteins_100g: 0.9,
    salt_100g: 0.0
  },
  pesche: {
    match: /\b(pesch[ae]|nettarin[ae]|pesch[ae]\s*noci)\b/i,
    "energy-kcal_100g": 30,
    fat_100g: 0.1,
    "saturated-fat_100g": 0.0,
    carbohydrates_100g: 6.1,
    sugars_100g: 6.1,
    fiber_100g: 1.6,
    proteins_100g: 0.8,
    salt_100g: 0.0
  },
  patate: {
    match: /\b(patat[ae])\b/i,
    "energy-kcal_100g": 85,
    fat_100g: 1.0,
    "saturated-fat_100g": 0.2,
    carbohydrates_100g: 17.9,
    sugars_100g: 0.4,
    fiber_100g: 1.6,
    proteins_100g: 2.1,
    salt_100g: 0.0
  },
  carote: {
    match: /\b(carrot[ae])\b/i,
    "energy-kcal_100g": 35,
    fat_100g: 0.2,
    "saturated-fat_100g": 0.0,
    carbohydrates_100g: 7.6,
    sugars_100g: 7.6,
    fiber_100g: 3.1,
    proteins_100g: 1.1,
    salt_100g: 0.1
  },
  broccoli: {
    match: /\b(broccol[oi]|cime\s*di\s*rapa|cavolfior[ei])\b/i,
    "energy-kcal_100g": 27,
    fat_100g: 0.4,
    "saturated-fat_100g": 0.0,
    carbohydrates_100g: 2.0,
    sugars_100g: 2.0,
    fiber_100g: 3.1,
    proteins_100g: 3.0,
    salt_100g: 0.0
  },
  finocchi: {
    match: /\b(finocchi[oi]?)\b/i,
    "energy-kcal_100g": 11,
    fat_100g: 0.0,
    "saturated-fat_100g": 0.0,
    carbohydrates_100g: 1.0,
    sugars_100g: 1.0,
    fiber_100g: 2.2,
    proteins_100g: 1.2,
    salt_100g: 0.1
  },
  zucchine: {
    match: /\b(zucchin[aei])\b/i,
    "energy-kcal_100g": 14,
    fat_100g: 0.1,
    "saturated-fat_100g": 0.0,
    carbohydrates_100g: 1.4,
    sugars_100g: 1.4,
    fiber_100g: 1.2,
    proteins_100g: 1.3,
    salt_100g: 0.0
  },
  pomodori: {
    match: /\b(pomodor[oi]|datterin[oi]|ciliegino|cuore\s*di\s*bue)\b/i,
    "energy-kcal_100g": 19,
    fat_100g: 0.2,
    "saturated-fat_100g": 0.0,
    carbohydrates_100g: 2.8,
    sugars_100g: 2.8,
    fiber_100g: 2.0,
    proteins_100g: 1.2,
    salt_100g: 0.0
  },
  generico_frutta: {
    match: null,
    "energy-kcal_100g": 45,
    fat_100g: 0.2,
    "saturated-fat_100g": 0.0,
    carbohydrates_100g: 10.0,
    sugars_100g: 8.5,
    fiber_100g: 2.0,
    proteins_100g: 0.7,
    salt_100g: 0.0
  }
};

function hasAnyNutrientValue(nutriments) {
  if (!nutriments || typeof nutriments !== "object") return false;
  const coreKeys = [
    "energy-kcal_100g",
    "energy-kj_100g",
    "fat_100g",
    "carbohydrates_100g",
    "sugars_100g",
    "fiber_100g",
    "proteins_100g",
    "salt_100g",
    "alcohol_100g"
  ];
  return coreKeys.some(k => {
    const v = nutriments[k];
    return v !== undefined && v !== null && v !== "" && Number.isFinite(Number(v));
  });
}

function getProducePresetByName(title) {
  const txt = String(title || "");
  for (const [key, preset] of Object.entries(FRESH_PRODUCE_REFERENCE_100G)) {
    if (key === "generico_frutta") continue;
    if (preset.match && preset.match.test(txt)) {
      return { key, preset };
    }
  }
  return { key: "generico_frutta", preset: FRESH_PRODUCE_REFERENCE_100G.generico_frutta };
}

function isSeasonalProduceItem(p) {
  if (!p) return false;
  if (p._manualEdited) return false;
  if (p._estimatedFromTable) return true;
  const cats = Array.isArray(p.categories_tags) ? p.categories_tags.join(" ").toLowerCase() : "";
  if (/(yogurt|yaourt|kefir|milk|latte|cheese|formagg|ricotta|meat|carne|pollo|tacchino|fish|pesce|pasta|bread|pane|biscuit|cookie|snack|drink|bevanda|wine|vino|beer|birra|oil|olio|sauce|salsa|canned|conserv)/i.test(cats)) {
    return false;
  }
  const title = `${p.product_name_it || ""} ${p.product_name || ""}`.toLowerCase();
  if (/\b(yogurt|yaourt|kefir|latte|formaggio|ricotta|mozzarella|prosciutto|salame|tonno|sgombro|pasta|riso|pane|biscotti|snack|vino|birra)\b/i.test(title)) {
    return false;
  }
  const genre = typeof detectProductGenre === "function" ? detectProductGenre(p) : "";
  return genre === "Frutta e Verdura" || Boolean(p._manualDraft);
}

function applyProduceReferenceIfMissing(p, forceByTitle = false) {
  if (!p || p._manualEdited) return p;
  if (!isSeasonalProduceItem(p)) return p;
  if (!forceByTitle && hasAnyNutrientValue(p.nutriments)) return p;

  const title = p.product_name_it || p.product_name || "";
  const { key, preset } = getProducePresetByName(title);

  if (!p._origNutriments) {
    p._origNutriments = { ...(p.nutriments || {}) };
  }
  p.nutriments = {
    ...(p.nutriments || {}),
    "energy-kcal_100g": preset["energy-kcal_100g"],
    fat_100g: preset.fat_100g,
    "saturated-fat_100g": preset["saturated-fat_100g"],
    carbohydrates_100g: preset.carbohydrates_100g,
    sugars_100g: preset.sugars_100g,
    fiber_100g: preset.fiber_100g,
    proteins_100g: preset.proteins_100g,
    salt_100g: preset.salt_100g
  };
  p._estimatedFromTable = true;
  p._estimatedPresetKey = key;
  return p;
}

function ensureAlcoholDefaultIfNeeded(p) {
  if (!p || p._manualEdited) return;
  const currentAlc = val(p.nutriments, ["alcohol_100g", "alcohol_value", "alcohol"]);
  if (currentAlc !== null) return;
  const cats = Array.isArray(p?.categories_tags) ? p.categories_tags.join(" ") : "";
  const title = `${p?.product_name_it || ""} ${p?.product_name || ""}`;
  const hay = `${cats} ${title}`.toLowerCase().replace(/_/g, "-");
  if (/(olive|olives|taggiasca|tonno|tuna|sardine|sgombro|vongol|cozz|calamar|gamber|polpo|carciofi|peperoncino|the-verde|green-tea|acqua|water|in-aceto|cipolline|cetrioli)/i.test(hay)) {
    return;
  }
  if (/\b(barbera|vino|wines|nebbiolo|chianti|prosecco|spumante|alcoholic-beverages)\b/i.test(hay)) {
    p.nutriments = {
      ...(p.nutriments || {}),
      alcohol_100g: 13.5
    };
  } else if (/\b(birra|beer)\b/i.test(hay)) {
    p.nutriments = {
      ...(p.nutriments || {}),
      alcohol_100g: 5.0
    };
  }
}

function hydrateProductState(rawProd, savedMeta = null, code = "") {
  const isManualEdited = Boolean(
    (savedMeta && savedMeta._manualEdited) ||
    (rawProd && rawProd._manualEdited) ||
    (savedMeta && savedMeta.customNutriments)
  );

  const mergedNut = {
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

  const prod = {
    ...(rawProd || {}),
    code: String(code || (rawProd && rawProd.code) || (savedMeta && savedMeta.code) || "").trim(),
    product_name_it: resolvedTitle || (rawProd && rawProd.product_name_it) || "",
    product_name: resolvedTitle || (rawProd && rawProd.product_name) || "",
    brands: resolvedBrand,
    _manualDraft: Boolean(rawProd && rawProd._manualDraft),
    _manualEdited: isManualEdited,
    _estimatedFromTable: isManualEdited ? false : Boolean(rawProd && rawProd._estimatedFromTable),
    _estimatedPresetKey: isManualEdited ? null : ((rawProd && rawProd._estimatedPresetKey) || null),
    _customImg: (savedMeta && "customImg" in savedMeta) ? savedMeta.customImg : (rawProd && rawProd._customImg) || null,
    _photoRemoved: Boolean((savedMeta && savedMeta.photoRemoved) || (rawProd && rawProd._photoRemoved)),
    nutriments: mergedNut
  };

  if (!prod._manualEdited) {
    applyProduceReferenceIfMissing(prod, false);
    ensureAlcoholDefaultIfNeeded(prod);
  }
  return prod;
}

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

  if (container && !$("viewRecipes")) {
    const sec = document.createElement("section");
    sec.id = "viewRecipes";
    sec.className = `${viewAlt.className} hidden`.trim();
    sec.innerHTML = `
      <div style="margin-bottom:10px">
        <h2 style="margin:0">Ricette · Diabete Tipo 2 &amp; Fegato Grasso</h2>
        <div class="muted" style="margin-top:3px;line-height:1.4">
          Scegli Colazione, Pranzo o Cena: ogni sezione raccoglie le ricette dedicate con ingredienti reperibili al supermercato.
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">
        <button type="button" class="btn secondary recipe-meal-filter active" data-rmeal="colazione" style="padding:6px 10px;font-size:0.85rem">Colazione</button>
        <button type="button" class="btn secondary recipe-meal-filter" data-rmeal="pranzo" style="padding:6px 10px;font-size:0.85rem">Pranzo</button>
        <button type="button" class="btn secondary recipe-meal-filter" data-rmeal="cena" style="padding:6px 10px;font-size:0.85rem">Cena</button>
      </div>
      <div id="recipesList"></div>`;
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

  const mealLabels = {
    colazione: "Colazione",
    pranzo: "Pranzo",
    cena: "Cena"
  };
  const activeMeal = mealLabels[recipeMealFilter] ? recipeMealFilter : "colazione";
  const items = METABOLIC_RECIPES.filter(r => r.meal === activeMeal);

  listEl.innerHTML = `
    <div style="margin-bottom:14px">
      <h3 style="margin:0 0 8px;padding-bottom:4px;border-bottom:1px solid rgba(0,0,0,0.12)">${esc(mealLabels[activeMeal])} (${items.length})</h3>
      ${items.map(r => `
        <div class="traffic-card" style="margin-bottom:10px;border-left:4px solid #0d9488">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px">
            <div class="traffic-heading">${esc(r.title)}</div>
            <span class="badge green">${r.minutes} min</span>
          </div>
          <p style="margin:6px 0 4px"><b>Ingredienti:</b> ${esc(r.ingredients)}</p>
          <p style="margin:4px 0"><b>Preparazione:</b> ${esc(r.steps)}</p>
          <div class="muted" style="margin-top:4px;font-size:0.86rem">${esc(r.metabolicNote)}</div>
        </div>`).join("")}
    </div>`;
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

  const kitReadyBox = `
    <div class="traffic-card" style="margin-top:14px;border-left:4px solid #0d9488">
      <div class="traffic-heading">In sintesi: la regola del "kit pronto"</div>
      <p style="margin:6px 0 0;line-height:1.45">
        Se in casa non mancano mai <b>finocchi/verdure amare + uova o pesce in scatola + yogurt greco + olio EVO + noci/semi</b>, qualsiasi alimento "Giallo" tu abbia in dispensa (pasta, riso, pane, cracker) può essere bilanciato in meno di 10 minuti senza alcun effetto dieta punitiva.
      </p>
    </div>`;

  if (!filtered.length) {
    listEl.innerHTML = `<p class="muted">Nessun alimento in questo filtro.</p>` + kitReadyBox;
    return;
  }

  const areas = [
    "1. Dispensa a lunga conservazione",
    "2. Frigorifero (la spesa fresca settimanale)",
    "3. Freezer (il paracadute salva-cena)"
  ];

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
                <div class="muted" style="margin-top:3px;line-height:1.4">${esc(item.note)}</div>
              </div>
            </label>`;
        }).join("")}
      </div>`;
  }).join("") + kitReadyBox;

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
    const idx = archive.findIndex(x => String(x.id) === String(entryId) || x.code === currentProduct.code);
    if (idx !== -1) {
      const customImg = currentProduct._photoRemoved ? "" : (currentProduct._customImg || null);
      archive[idx] = {
        ...archive[idx],
        img: getEffectiveProductImage(currentProduct),
        customImg,
        photoRemoved: Boolean(currentProduct._photoRemoved),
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
        manualSaveFeedback = "Foto aggiornata e salvata in Archivio.";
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
      manualSaveFeedback = "Foto rimossa e salvata in Archivio.";
      persistCurrentPhotoState();
      renderProduct(currentProduct);
    };
  }
}

function safeClassifyAdditive(tag) {
  if (typeof classifyAdditive === "function") {
    return classifyAdditive(tag);
  }
  const clean = String(tag || "").replace(/^en:/i, "").toUpperCase();
  return { code: clean, name: "Additivo", risk: "limited", label: "Da valutare" };
}

function makeEntryId(code, store, fallbackIdx = 0) {
  const cleanCode = String(code || "").trim() || `item_${fallbackIdx}`;
  const cleanStore = String(store || "").trim().toLowerCase().replace(/\s+/g, " ");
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

  const rawQty = val(p, ["product_quantity"]);
  if (rawQty !== null && rawQty > 0) {
    const u = String(p?.product_quantity_unit || "g").toLowerCase();
    if (u === "kg" || u === "l") return Math.round(rawQty * 1000);
    if (u === "cl") return Math.round(rawQty * 10);
    return Math.round(rawQty);
  }

  const alcohol = val(p?.nutriments, ["alcohol_100g", "alcohol_value", "alcohol"]);
  if (alcohol !== null && alcohol > 0) {
    return 750;
  }
  return "";
}

function detectStrictAlcoholic(p, alcohol) {
  if (alcohol !== null && alcohol > 0.5) return true;
  const cats = Array.isArray(p?.categories_tags) ? p.categories_tags.join(" ") : "";
  const title = `${p?.product_name_it || ""} ${p?.product_name || ""}`;
  const hay = `${cats} ${title}`.toLowerCase().replace(/_/g, "-");

  if (/(olive|olives|taggiasca|tonno|tuna|sardine|sgombro|vongol|cozz|calamar|gamber|polpo|carciofi|peperoncino|the-verde|green-tea|acqua|water|in-aceto|cipolline|cetrioli)/i.test(hay)) {
    return false;
  }
  return /\b(alcoholic-beverages|wines|vino|barbera|nebbiolo|chianti|prosecco|spumante|birra|beer|whisky|rum|gin|vodka|grappa|amaro|liquore)\b/i.test(hay);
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

function createManualProductDraft(code, activeStore) {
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

function openSavedArchiveEntry(item) {
  const prod = hydrateProductState(item.raw, item, item.code);
  currentProduct = prod;
  currentEntryId = item.id;
  manualSaveFeedback = "";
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
  const matchingEntry = savedMeta || getArchive().find(x => x.code === code && (!activeStore || (x.store || "") === activeStore)) || getArchive().find(x => x.code === code) || null;

  if (matchingEntry && !forceRemote && matchingEntry._manualEdited) {
    openSavedArchiveEntry(matchingEntry);
    return;
  }

  currentProduct = null;
  currentEntryId = null;
  manualSaveFeedback = "";
  if (!matchingEntry) {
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

    currentProduct = hydrateProductState({ ...data.product, _manualDraft: false }, matchingEntry, code);
    currentEntryId = matchingEntry?.id || makeEntryId(code, activeStore);

    if ($("portion")) $("portion").value = matchingEntry?.portion || 100;
    if ($("packWeight")) $("packWeight").value = matchingEntry?.packWeight || parseQuantityGrams(currentProduct);
    if ($("priceInput")) $("priceInput").value = matchingEntry?.price || "";
    if ($("storeInput")) $("storeInput").value = matchingEntry?.store ?? activeStore;

    switchTab("tabScan");
    renderProduct(currentProduct);
  } catch (e) {
    if (matchingEntry?.raw) {
      currentProduct = hydrateProductState({ ...matchingEntry.raw, _manualDraft: true }, matchingEntry, code);
      currentEntryId = matchingEntry.id;
      manualSaveFeedback = "Caricato dall'Archivio locale.";
      if ($("portion")) $("portion").value = matchingEntry.portion || 100;
      if ($("packWeight")) $("packWeight").value = matchingEntry.packWeight || parseQuantityGrams(currentProduct);
      if ($("priceInput")) $("priceInput").value = matchingEntry.price || "";
      if ($("storeInput")) $("storeInput").value = matchingEntry.store ?? activeStore;
      switchTab("tabScan");
      renderProduct(currentProduct);
      return;
    }

    currentProduct = hydrateProductState(createManualProductDraft(code, activeStore), null, code);
    applyProduceReferenceIfMissing(currentProduct, true);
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
  const genreLabel = typeof detectProductGenre === "function" ? detectProductGenre(p) : "Latticini, Formaggi e uova";
  const isDrink = genreLabel === "Bevande" || (alcohol !== null && alcohol > 0) || detectStrictAlcoholic(p, alcohol);
  const isFreshProduce = isSeasonalProduceItem(p);

  const hasKnownAlcohol = alcohol !== null && alcohol > 0.5 && detectStrictAlcoholic(p, alcohol);
  const simpleFood = typeof isSimpleOrWholeFood === "function"
    ? isSimpleOrWholeFood(p, ingText, carbs, sugars, sat)
    : isFreshProduce;

  const additives = (Array.isArray(p.additives_tags) ? p.additives_tags : []).map(safeClassifyAdditive);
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
  if (isFreshProduce && !hasKnownAlcohol && highRiskAdd === 0) {
    if (pCarbs !== null && pCarbs > 25) {
      diabetes = {
        color: "orange",
        label: "Giallo · porzione ricca di amido/carboidrati",
        reason: `${fmt(pCarbs)} carboidrati (di cui ${fmt(pSugars)} zuccheri) e ${fmt(pFiber)} fibre nella porzione da ${portion} g.`
      };
    } else if (pSugars !== null && pSugars > 18) {
      diabetes = {
        color: "orange",
        label: "Giallo · porzione abbondante di zuccheri naturali",
        reason: `${fmt(pSugars)} zuccheri naturali e ${fmt(pFiber)} fibre nella porzione da ${portion} g.`
      };
    } else {
      diabetes = {
        color: "green",
        label: "Verde · frutta/verdura fresca (stima porzione)",
        reason: `${fmt(pCarbs)} carboidrati e ${fmt(pFiber)} fibre nella porzione da ${portion} g.`
      };
    }
  } else if (pCarbs === null && pSugars === null) {
    diabetes = simpleFood
      ? { color: "green", label: "Verde · basso carico glicemico", reason: "Alimento semplice senza zuccheri rilevanti (dati su 100g parziali nel database)." }
      : { color: "orange", label: "Da verificare in etichetta", reason: "Valori non presenti in etichetta o nel database: puoi salvarlo comunque in Archivio." };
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
      diabetes = { color: "orange", label: "Giallo · moderato", reason: `${fmt(pCarbs)} carboidrati, ${fmt(pSugars)} zuccheri nella porzione.` };
    } else {
      diabetes = { color: "green", label: "Verde · favorevole", reason: `${fmt(pCarbs)} carboidrati e ${fmt(pSugars)} zuccheri nella porzione.` };
    }
  }

  let liver;
  if (hasKnownAlcohol) {
    liver = {
      color: "red",
      label: "Rosso · contiene alcol",
      reason: `Alcol ${fmt(alcohol, "% vol")}: sfavorevole per il fegato grasso.`
    };
  } else if (isFreshProduce && highRiskAdd === 0 && (pSat === null || pSat <= 2.5)) {
    liver = {
      color: "green",
      label: "Verde · ortofrutta fresca favorevole",
      reason: `Fibre ${fmt(pFiber)} e grassi saturi ${fmt(pSat)} nella porzione da ${portion} g.`
    };
  } else if ((pAdded !== null && pAdded > 10) || (pSat !== null && pSat > 5) || (!simpleFood && nova === 4 && (pSugars ?? 0) > 8)) {
    liver = {
      color: "red",
      label: "Rosso · da limitare",
      reason: "Elevato apporto di zuccheri aggiunti o grassi saturi nella porzione."
    };
  } else if (simpleFood && (pSat === null || pSat <= 2.5)) {
    liver = {
      color: "green",
      label: "Verde · favorevole",
      reason: "Alimento semplice senza zuccheri aggiunti né eccesso di grassi saturi."
    };
  } else if ((pAdded !== null && pAdded > 5) || (pSat !== null && pSat > 2.2) || (pSugars !== null && pSugars > 7)) {
    liver = {
      color: "orange",
      label: "Giallo · attenzione",
      reason: "Valori moderati di zuccheri o grassi saturi nella porzione."
    };
  } else if (pCarbs === null && pSugars === null && pSat === null) {
    liver = {
      color: "orange",
      label: "Valori non disponibili",
      reason: "Nessun dato nutrizionale indicato sulla confezione."
    };
  } else {
    liver = {
      color: "green",
      label: "Verde · favorevole",
      reason: "Nessuna criticità rilevante su zuccheri o grassi saturi."
    };
  }

  const baseEv = {
    kcal, fat, sat, carbs, sugars, fiber, protein, salt, alcohol,
    pKcal, pFat, pSat, pCarbs, pSugars, pFiber, pProtein, pSalt,
    hasKnownAlcohol, simpleFood,
    diabetes, liver, additives
  };

  const redFlags = (!isFreshProduce && typeof analyzeIngredientRedFlags === "function")
    ? analyzeIngredientRedFlags(p, baseEv)
    : [];

  let rankPoints = typeof computeMeritScore === "function"
    ? computeMeritScore({
        carbs, sugars, fiber, sat, salt,
        pCarbs, pSugars, pFiber, pSat, pSalt,
        highRiskAdd,
        additivesCount: additives.length,
        isSimpleFood: simpleFood,
        hasKnownAlcohol
      })
    : 50;

  if (isFreshProduce && !hasKnownAlcohol && highRiskAdd === 0) {
    rankPoints = diabetes.color === "green" && liver.color === "green" ? 84 : 74;
  }

  let rankColor = "green";
  let rankText = isFreshProduce && !hasKnownAlcohol && highRiskAdd === 0
    ? `Verde · Ortofrutta (${rankPoints}/100)`
    : `Verde · Favorevole (${rankPoints}/100)`;

  if (diabetes.color === "red" || liver.color === "red" || highRiskAdd > 0 || hasKnownAlcohol) {
    rankColor = "red";
    rankText = `Rosso · Da limitare (${rankPoints}/100)`;
  } else if (diabetes.color === "orange" || liver.color === "orange") {
    rankColor = "orange";
    rankText = isFreshProduce
      ? `Giallo · Ortofrutta (${rankPoints}/100)`
      : `Giallo · Con moderazione (${rankPoints}/100)`;
  }

  const factors = [];
  if (pSugars !== null) {
    factors.push({
      name: "Zuccheri nella porzione",
      valueText: fmt(pSugars),
      positive: pSugars <= 4,
      pct: Math.min(100, Math.round((pSugars / 15) * 100)),
      minLabel: "0 g",
      midLabel: "5 g",
      maxLabel: "15+ g",
      note: "Gli zuccheri semplici influiscono direttamente su glicemia e fegato."
    });
  }
  if (pCarbs !== null) {
    factors.push({
      name: "Carboidrati totali nella porzione",
      valueText: fmt(pCarbs),
      positive: pCarbs <= 12,
      pct: Math.min(100, Math.round((pCarbs / 30) * 100)),
      minLabel: "0 g",
      midLabel: "15 g",
      maxLabel: "30+ g",
      note: "Da valutare insieme a fibre e abbinamenti del pasto."
    });
  }
  if (pFiber !== null) {
    factors.push({
      name: "Fibre nella porzione",
      valueText: fmt(pFiber),
      positive: pFiber >= 3,
      pct: Math.max(0, Math.min(100, Math.round(100 - (pFiber / 8) * 100))),
      minLabel: "8+ g",
      midLabel: "4 g",
      maxLabel: "0 g",
      note: "Le fibre rallentano l'assorbimento degli zuccheri."
    });
  }
  if (pSat !== null) {
    factors.push({
      name: "Grassi saturi nella porzione",
      valueText: fmt(pSat),
      positive: pSat <= 1.8,
      pct: Math.min(100, Math.round((pSat / 6) * 100)),
      minLabel: "0 g",
      midLabel: "2 g",
      maxLabel: "6+ g",
      note: "Importanti da contenere per fegato e profilo lipidico."
    });
  }
  if (pSalt !== null) {
    factors.push({
      name: "Sale nella porzione",
      valueText: fmt(pSalt),
      positive: pSalt <= 0.6,
      pct: Math.min(100, Math.round((pSalt / 1.5) * 100)),
      minLabel: "0 g",
      midLabel: "0,6 g",
      maxLabel: "1,5+ g",
      note: "Da tenere sotto controllo nella giornata."
    });
  }

  return {
    ...baseEv,
    isDrink,
    isFreshProduce,
    rankColor, rankText, rankPoints,
    redFlags, factors
  };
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

  let statusNote = `<div class="muted" style="margin-top:6px;font-size:0.84rem">Indica tipo/nome, marca/provenienza, valori per 100 g e premi "Aggiorna scheda" o "Salva in Archivio".</div>`;
  if (p._manualEdited) {
    statusNote = `<div style="margin-top:6px;font-size:0.85rem;font-weight:600;color:#0d9488">Dati personalizzati salvati (non sovrascritti).</div>`;
  } else if (p._estimatedFromTable) {
    const presetLabel = p._estimatedPresetKey && p._estimatedPresetKey !== "generico_frutta"
      ? ` (${p._estimatedPresetKey})`
      : " (ortofrutta generica)";
    statusNote = `<div style="margin-top:6px;font-size:0.84rem;font-weight:600;color:#2563eb">Stima media per 100 g${esc(presetLabel)}.</div>`;
  }

  const feedbackHtml = manualSaveFeedback
    ? `<div style="margin-top:8px;padding:6px 8px;border-radius:6px;background:rgba(13,148,136,0.12);font-size:0.86rem;font-weight:600">${esc(manualSaveFeedback)}</div>`
    : "";

  const metaFields = `
    <div style="margin-top:8px;display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px">
      <label style="font-size:0.82rem">Tipo / Nome prodotto<br><input id="edTitle" type="text" value="${esc(titleVal)}" placeholder="Es. Yogurt Zero al Caffè" style="width:100%"></label>
      <label style="font-size:0.82rem">Marca / Provenienza<br><input id="edBrand" type="text" value="${esc(brandVal)}" placeholder="Es. Primia" style="width:100%"></label>
    </div>`;

  return `
    <div id="manualNutrientsBox" class="traffic-card" style="margin-bottom:10px;border-left:4px solid #475569">
      <div class="traffic-heading">Tipo, Marca &amp; Valori Nutrizionali (per 100 g / 100 ml)</div>
      ${statusNote}
      ${metaFields}
      <div style="margin-top:8px;display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px">
        <label style="font-size:0.82rem">Energia kcal<br><input id="edKcal" type="number" step="0.1" value="${kcalVal ?? ""}" style="width:100%"></label>
        <label style="font-size:0.82rem">Grassi g<br><input id="edFat" type="number" step="0.1" value="${fatVal ?? ""}" style="width:100%"></label>
        <label style="font-size:0.82rem">di cui grassi saturi g<br><input id="edSat" type="number" step="0.1" value="${satVal ?? ""}" style="width:100%"></label>
        <label style="font-size:0.82rem">Carboidrati g<br><input id="edCarbs" type="number" step="0.1" value="${cVal ?? ""}" style="width:100%"></label>
        <label style="font-size:0.82rem">di cui zuccheri g<br><input id="edSugars" type="number" step="0.1" value="${sVal ?? ""}" style="width:100%"></label>
        <label style="font-size:0.82rem">Fibre g<br><input id="edFiber" type="number" step="0.1" value="${fVal ?? ""}" style="width:100%"></label>
        <label style="font-size:0.82rem">Proteine g<br><input id="edProtein" type="number" step="0.1" value="${protVal ?? ""}" style="width:100%"></label>
        <label style="font-size:0.82rem">Sale g<br><input id="edSalt" type="number" step="0.01" value="${saltVal ?? ""}" style="width:100%"></label>
        <label style="font-size:0.82rem">Gradazione alcolica % vol<br><input id="edAlcohol" type="number" step="0.1" min="0" max="100" value="${alcVal ?? ""}" placeholder="Es. 13.5" style="width:100%"></label>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">
        <button type="button" id="applyManualNutrientsBtn" class="btn secondary" style="padding:6px 12px;font-size:0.85rem">Aggiorna scheda</button>
        <button type="button" id="resetManualNutrientsBtn" class="btn secondary" style="padding:6px 12px;font-size:0.85rem">Ripristina originali</button>
      </div>
      ${feedbackHtml}
    </div>`;
}

function buildCustomNutrientsSnapshot(p) {
  const n = p.nutriments || {};
  const alc = val(n, ["alcohol_100g", "alcohol_value", "alcohol"]);
  if (!p._manualEdited && !p._estimatedFromTable && alc === null) return null;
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

function bindManualNutrientsEvents(p) {
  const applyBtn = $("applyManualNutrientsBtn");
  if (applyBtn) {
    applyBtn.onclick = () => {
      if (!currentProduct) return;

      const prevTitle = currentProduct.product_name_it || currentProduct.product_name || "";
      if ($("edTitle")) {
        const t = $("edTitle").value.trim();
        if (t) {
          currentProduct.product_name_it = t;
          currentProduct.product_name = t;
        }
      }
      if ($("edBrand")) {
        currentProduct.brands = $("edBrand").value.trim();
      }

      const parseOpt = id => {
        const raw = $(id)?.value;
        if (raw === undefined || String(raw).trim() === "") return null;
        const num = Number(String(raw).replace(",", "."));
        return Number.isFinite(num) ? num : null;
      };

      const kcal = parseOpt("edKcal");
      const fat = parseOpt("edFat");
      const sat = parseOpt("edSat");
      const c = parseOpt("edCarbs");
      const s = parseOpt("edSugars");
      const f = parseOpt("edFiber");
      const prot = parseOpt("edProtein");
      const salt = parseOpt("edSalt");
      const alc = parseOpt("edAlcohol");

      if (!currentProduct._origNutriments) {
        currentProduct._origNutriments = { ...(currentProduct.nutriments || {}) };
      }

      const newTitle = currentProduct.product_name_it || currentProduct.product_name || "";
      const titleChanged = newTitle !== prevTitle;

      const updatedNutriments = { ...(currentProduct.nutriments || {}) };
      const fieldsMap = [
        ["energy-kcal_100g", kcal],
        ["fat_100g", fat],
        ["saturated-fat_100g", sat],
        ["carbohydrates_100g", c],
        ["sugars_100g", s],
        ["fiber_100g", f],
        ["proteins_100g", prot],
        ["salt_100g", salt],
        ["alcohol_100g", alc]
      ];
      for (const [k, v] of fieldsMap) {
        updatedNutriments[k] = v;
      }

      const hasAnyNut = [kcal, fat, sat, c, s, f, prot, salt, alc].some(x => x !== null);
      currentProduct.nutriments = updatedNutriments;
      currentProduct._manualEdited = true;
      currentProduct._estimatedFromTable = false;

      if (titleChanged && !hasAnyNut && isSeasonalProduceItem(currentProduct)) {
        applyProduceReferenceIfMissing(currentProduct, true);
        ensureAlcoholDefaultIfNeeded(currentProduct);
      }

      try {
        const storeVal = $("storeInput")?.value.trim() || "";
        const entryId = currentEntryId || makeEntryId(currentProduct.code, storeVal);
        currentEntryId = entryId;
        const archive = getArchive();
        const portion = Math.max(1, Math.min(2000, Number($("portion")?.value) || 100));
        const packWeight = parseFloat($("packWeight")?.value) || null;
        const price = parseFloat($("priceInput")?.value) || null;
        const ev = evaluateProduct(currentProduct, portion);
        const genre = typeof detectProductGenre === "function" ? detectProductGenre(currentProduct) : "Latticini, Formaggi e uova";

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

        const idx = archive.findIndex(x => String(x.id) === String(entryId) || x.code === currentProduct.code);
        if (idx !== -1) {
          archive[idx] = { ...archive[idx], ...updatedEntry };
        } else {
          archive.unshift(updatedEntry);
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(archive));
        manualSaveFeedback = "Scheda aggiornata e salvata in Archivio!";
      } catch (e) {
        manualSaveFeedback = "Scheda aggiornata in memoria; premi 'Salva in Archivio'.";
      }

      renderProduct(currentProduct);
    };
  }

  const resetBtn = $("resetManualNutrientsBtn");
  if (resetBtn) {
    resetBtn.onclick = () => {
      if (!currentProduct) return;
      if (currentProduct._origNutriments) {
        currentProduct.nutriments = { ...currentProduct._origNutriments };
      }
      currentProduct._manualEdited = false;
      currentProduct._estimatedFromTable = false;
      if (!hasAnyNutrientValue(currentProduct.nutriments)) {
        applyProduceReferenceIfMissing(currentProduct, true);
      }
      ensureAlcoholDefaultIfNeeded(currentProduct);
      manualSaveFeedback = "Ripristinati i valori.";
      renderProduct(currentProduct);
    };
  }
}

function renderSmartCoachPanels(p, ev, portion) {
  const host = ensureSmartPanelsContainer();
  if (!host) return;

  let extraHtml = "";
  try {
    const advice = (!ev.isFreshProduce && typeof buildPortionAndTherapyAdvice === "function")
      ? buildPortionAndTherapyAdvice(p, ev, portion)
      : null;

    const tailoredPlan = (!ev.isFreshProduce && typeof buildTailoredProductPlan === "function")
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

    const showImmediateAlts = !ev.isFreshProduce && (ev.rankColor === "red" || ev.rankColor === "orange");
    const immediateAltsHtml = showImmediateAlts ? `
      <div class="traffic-card" style="margin-bottom:10px;border-left:4px solid #16a34a">
        <div class="traffic-heading">Alternative nei Supermercati Italiani</div>
        <div id="inlineCuratedAlts">
          ${curatedAlts.map((alt, i) => `
            <div style="margin-bottom:8px;padding:8px;border-radius:8px;background:rgba(22,163,74,0.07)">
              <b>${i + 1}. ${esc(alt.name)}</b>
              <div class="muted" style="margin-top:2px">${esc(alt.benefit)}</div>
            </div>`).join("")}
        </div>
        <div id="inlineLiveAlts" class="muted" style="font-size:0.88rem;margin-top:6px"></div>
      </div>` : "";

    extraHtml = portionHtml + flagsHtml + tailoredHtml + immediateAltsHtml;
    if (showImmediateAlts) {
      fetchInlineLiveAlternatives(p);
    }
  } catch (e) {
    extraHtml = "";
  }

  host.innerHTML = renderManualNutrientsEditor(p) + extraHtml;
  bindManualNutrientsEvents(p);
}

async function fetchInlineLiveAlternatives(p) {
  const box = $("inlineLiveAlts");
  if (!box) return;
  const cats = Array.isArray(p?.categories_tags) ? p.categories_tags : [];
  const mainCat = cats[cats.length - 1] || cats[0];
  if (!mainCat) {
    box.textContent = "";
    return;
  }

  try {
    const url = `https://world.openfoodfacts.org/api/v2/search?categories_tags=${encodeURIComponent(mainCat)}&countries_tags=en:italy&page_size=10&fields=code,product_name,product_name_it,brands,nutriments,additives_tags,nova_group,ingredients_text_it,ingredients_text`;
    const r = await fetch(url);
    if (!r.ok) { box.textContent = ""; return; }
    const data = await r.json();
    const baseScore = evaluateProduct(p, 100).rankPoints;
    const matches = (data.products || [])
      .filter(x => x.code && x.code !== p.code)
      .map(item => ({ item, ev: evaluateProduct(item, 100) }))
      .filter(x => x.ev.rankColor === "green" || x.ev.rankPoints > baseScore)
      .slice(0, 2);

    if (!matches.length) {
      box.textContent = "";
      return;
    }

    box.innerHTML = `<div style="margin-top:6px;padding-top:6px;border-top:1px dashed rgba(0,0,0,0.15)">
      <b>Altri riscontri nel database Italia:</b>
      ${matches.map(({ item, ev }) => `
        <div style="margin-top:4px">
          • <a href="#" data-altcode="${esc(item.code)}" style="font-weight:600">${esc(item.product_name_it || item.product_name)}</a>
          (${esc(item.brands || "Marca n.d.")} · Merito ${ev.rankPoints}/100)
        </div>`).join("")}
    </div>`;

    box.querySelectorAll("a[data-altcode]").forEach(a => {
      a.onclick = e => {
        e.preventDefault();
        findProduct(a.dataset.altcode);
      };
    });
  } catch (e) {
    box.textContent = "";
  }
}

function renderProduct(p) {
  const portion = Math.max(1, Math.min(2000, Number($("portion")?.value) || 100));
  const ev = evaluateProduct(p, portion);
  updateUnitPriceNote();
  ensurePhotoControls();

  const genreLabel = typeof detectProductGenre === "function" ? detectProductGenre(p) : "Latticini, Formaggi e uova";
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
    const alcoholCard = ev.isDrink ? `
      <div class="metric" style="border-left:4px solid ${ev.hasKnownAlcohol ? "#dc2626" : "#0d9488"}">
        <small>Gradazione alcolica</small>
        <b>${ev.alcohol !== null ? fmt(ev.alcohol, "% vol") : "n.d."}</b>
        <small>${ev.hasKnownAlcohol ? "Impatto su fegato e glicemia" : "Bevanda / dato non indicato"}</small>
      </div>` : "";

    $("metrics").innerHTML = alcoholCard + rows.map(([label, v, u]) => `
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
    $("warning").classList.toggle("hidden", missing < 2 || ev.simpleFood || ev.isFreshProduce);
    $("warning").textContent = "Valori nutrizionali non presenti o parziali: puoi comunque salvare il prodotto in Archivio o compilare i campi opzionali qui sopra.";
  }

  const ingText = p.ingredients_text_it || p.ingredients_text || "Elenco ingredienti non disponibile (normale per ortofrutta fresca).";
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

  if ($("edTitle")) {
    const t = $("edTitle").value.trim();
    if (t) {
      currentProduct.product_name_it = t;
      currentProduct.product_name = t;
    }
  }
  if ($("edBrand")) {
    currentProduct.brands = $("edBrand").value.trim();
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
    currentProduct._estimatedFromTable = false;
    currentProduct.nutriments = {
      ...(currentProduct.nutriments || {}),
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
  const genre = typeof detectProductGenre === "function" ? detectProductGenre(currentProduct) : "Latticini, Formaggi e uova";
  const archive = getArchive().filter(x => String(x.id) !== String(entryId));

  const customNutriments = buildCustomNutrientsSnapshot(currentProduct);
  const customImg = currentProduct._photoRemoved ? "" : (currentProduct._customImg || null);
  const effectiveImg = getEffectiveProductImage(currentProduct);

  archive.unshift({
    id: entryId,
    code: currentProduct.code,
    name: currentProduct.product_name_it || currentProduct.product_name || "Prodotto",
    brand: currentProduct.brands || "",
    genre,
    img: effectiveImg,
    customImg,
    photoRemoved: Boolean(currentProduct._photoRemoved),
    portion,
    packWeight,
    price,
    store,
    _manualEdited: Boolean(currentProduct._manualEdited || customNutriments),
    rankColor: ev.rankColor,
    rankText: ev.rankText,
    rankPoints: ev.rankPoints,
    customNutriments,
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
    const genre = typeof detectProductGenre === "function"
      ? detectProductGenre({
          ...prod,
          product_name_it: item.name || prod.product_name_it,
          product_name: item.name || prod.product_name,
          brands: item.brand || prod.brands
        })
      : (item.genre || "Latticini, Formaggi e uova");
    const displayImg = getEffectiveProductImage(prod) || (item.photoRemoved ? "" : (item.img || ""));
    return { item, prod, ev, genre, displayImg };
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
      return b.ev.rankPoints - a.ev.rankPoints;
    });
  }

  const renderRow = ({ item, ev, genre, displayImg }) => {
    const checked = selectedIds.has(String(item.id)) ? "checked" : "";
    const priceInfo = item.price
      ? ` · ${fmtEuro(item.price)}${item.packWeight ? ` (${fmtEuro((item.price / item.packWeight) * 1000)}/l-kg)` : ""}`
      : "";
    const storeInfo = item.store ? ` · <b>${esc(item.store)}</b>` : "";

    return `
      <div class="archive-item">
        <input type="checkbox" class="cmp-check" data-id="${esc(item.id)}" ${checked} aria-label="Seleziona prodotto">
        ${displayImg ? `<img src="${esc(displayImg)}" class="prod-thumb" alt="">` : `<div class="prod-thumb"></div>`}
        <div class="archive-body" data-id="${esc(item.id)}">
          <b>${esc(item.name || "Prodotto")}</b>
          <div class="muted">${esc(item.brand || "")} · ${esc(genre)}${storeInfo} · ${item.portion || 100} g/ml${esc(priceInfo)}</div>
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
      if (!found) return;
      const { item } = found;
      openSavedArchiveEntry(item);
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
  const bestReason = `Miglior punteggio di merito tra i ${items.length} prodotti selezionati: <b>${esc(best.item.name)}</b> (${best.ev.rankPoints}/100${best.item.store ? ` · ${esc(best.item.store)}` : ""}).`;

  box.innerHTML = `
    <h3 style="margin-top:0">Confronto diretto (${items.length} prodotti · ordinato per merito)</h3>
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
            <td><b>Punteggio merito</b></td>
            ${items.map(({ ev }) => `<td><span class="badge ${ev.rankColor}"><span class="dot ${ev.rankColor}"></span> ${ev.rankPoints}/100</span></td>`).join("")}
          </tr>
          <tr>
            <td><b>Diabete / Glicemia</b></td>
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
            <td><b>Energia / porzione</b></td>
            ${items.map(({ ev }) => `<td>${fmt(ev.pKcal, "kcal")}</td>`).join("")}
          </tr>
          <tr>
            <td><b>Grassi / porzione</b></td>
            ${items.map(({ ev }) => `<td>${fmt(ev.pFat)}</td>`).join("")}
          </tr>
          <tr>
            <td><b>di cui grassi saturi / porzione</b></td>
            ${items.map(({ ev }) => `<td>${fmt(ev.pSat)}</td>`).join("")}
          </tr>
          <tr>
            <td><b>Carboidrati / porzione</b></td>
            ${items.map(({ ev }) => `<td>${fmt(ev.pCarbs)}</td>`).join("")}
          </tr>
          <tr>
            <td><b>di cui zuccheri / porzione</b></td>
            ${items.map(({ ev }) => `<td>${fmt(ev.pSugars)}</td>`).join("")}
          </tr>
          <tr>
            <td><b>Fibre / porzione</b></td>
            ${items.map(({ ev }) => `<td>${fmt(ev.pFiber)}</td>`).join("")}
          </tr>
          <tr>
            <td><b>Proteine / porzione</b></td>
            ${items.map(({ ev }) => `<td>${fmt(ev.pProtein)}</td>`).join("")}
          </tr>
          <tr>
            <td><b>Sale / porzione</b></td>
            ${items.map(({ ev }) => `<td>${fmt(ev.pSalt)}</td>`).join("")}
          </tr>
          <tr>
            <td><b>Gradazione alcolica</b></td>
            ${items.map(({ ev }) => `<td>${ev.alcohol !== null ? fmt(ev.alcohol, "% vol") : (ev.isDrink ? "n.d." : "—")}</td>`).join("")}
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

  const curatedSection = curatedAlts.length ? `
    <div style="margin-bottom:14px">
      <h4 style="margin:0 0 6px">Alternative consigliate nei supermercati italiani</h4>
      ${curatedAlts.map((alt, idx) => `
        <div class="archive-item" style="flex-direction:column;align-items:flex-start">
          <b>${idx + 1}. ${esc(alt.name)}</b>
          <div class="muted">${esc(alt.benefit)}</div>
        </div>`).join("")}
    </div>` : "";

  const cats = Array.isArray(currentProduct.categories_tags) ? currentProduct.categories_tags : [];
  const mainCat = cats[cats.length - 1] || cats[0];
  if (!mainCat) {
    box.innerHTML = curatedSection;
    return;
  }

  if ($("altIntro")) {
    $("altIntro").textContent = `Alternative per "${currentProduct.product_name_it || currentProduct.product_name}":`;
  }
  box.innerHTML = curatedSection + `<p class="muted">Ricerca prodotti specifici su Open Food Facts Italia…</p>`;

  try {
    const url = `https://world.openfoodfacts.org/api/v2/search?categories_tags=${encodeURIComponent(mainCat)}&countries_tags=en:italy&page_size=12&fields=code,product_name,product_name_it,brands,quantity,image_front_small_url,nutriments,additives_tags,nova_group,ingredients_text_it,ingredients_text`;
    const r = await fetch(url);
    const data = await r.json();
    const baseScore = evaluateProduct(currentProduct, 100).rankPoints;
    const better = (data.products || [])
      .filter(x => x.code && x.code !== currentProduct.code)
      .map(p => ({ p, ev: evaluateProduct(p, 100) }))
      .filter(x => x.ev.rankPoints > baseScore || x.ev.rankColor === "green")
      .sort((a, b) => b.ev.rankPoints - a.ev.rankPoints)
      .slice(0, 6);

    if (!better.length) {
      box.innerHTML = curatedSection;
      return;
    }

    const dbHtml = `
      <h4 style="margin:10px 0 6px">Riscontri nel database italiano</h4>
      ${better.map(({ p, ev }) => `
        <div class="archive-item">
          ${p.image_front_small_url ? `<img src="${esc(p.image_front_small_url)}" class="prod-thumb" alt="">` : `<div class="prod-thumb"></div>`}
          <div class="archive-body" data-code="${esc(p.code)}">
            <b>${esc(p.product_name_it || p.product_name || "Prodotto alternativo")}</b>
            <div class="muted">${esc(p.brands || "")} · Carboidrati ${fmt(ev.carbs)}/100g · Zuccheri ${fmt(ev.sugars)}/100g · Fibre ${fmt(ev.fiber)}/100g</div>
            <span class="badge ${ev.rankColor}" style="margin-top:4px"><span class="dot ${ev.rankColor}"></span> ${esc(ev.rankText)}</span>
          </div>
        </div>`).join("")}`;

    box.innerHTML = curatedSection + dbHtml;

    box.querySelectorAll(".archive-body").forEach(el => {
      el.onclick = () => findProduct(el.dataset.code);
    });
  } catch (e) {
    box.innerHTML = curatedSection;
  }
}
