const ADDITIVE_RISK = {
  // Nessun rischio / generalmente sicuri
  "E100": { name: "Curcumina", risk: "none" },
  "E101": { name: "Riboflavina (Vitamina B2)", risk: "none" },
  "E140": { name: "Clorofille", risk: "none" },
  "E160A": { name: "Caroteni", risk: "none" },
  "E160C": { name: "Estratto di paprica", risk: "none" },
  "E162": { name: "Rosso di barbabietola", risk: "none" },
  "E170": { name: "Carbonato di calcio", risk: "none" },
  "E270": { name: "Acido lattico", risk: "none" },
  "E296": { name: "Acido malico", risk: "none" },
  "E300": { name: "Acido ascorbico (Vitamina C)", risk: "none" },
  "E306": { name: "Tocoferoli (Vitamina E)", risk: "none" },
  "E322": { name: "Lecitine", risk: "none" },
  "E322I": { name: "Lecitina", risk: "none" },
  "E330": { name: "Acido citrico", risk: "none" },
  "E331": { name: "Citrati di sodio", risk: "none" },
  "E410": { name: "Farina di semi di carrube", risk: "none" },
  "E412": { name: "Gomma di guar", risk: "none" },
  "E415": { name: "Gomma di xantano", risk: "none" },
  "E440": { name: "Pectine", risk: "none" },
  "E500": { name: "Carbonati di sodio", risk: "none" },
  "E500II": { name: "Bicarbonato di sodio", risk: "none" },
  "E503": { name: "Carbonati di ammonio", risk: "none" },

  // Rischio limitato (da non abusare)
  "E150A": { name: "Caramello semplice", risk: "limited" },
  "E150D": { name: "Caramello solfito-ammoniacale", risk: "limited" },
  "E200": { name: "Acido sorbico", risk: "limited" },
  "E202": { name: "Sorbato di potassio", risk: "limited" },
  "E220": { name: "Anidride solforosa", risk: "limited" },
  "E338": { name: "Acido fosforico", risk: "limited" },
  "E407": { name: "Carragenina", risk: "limited" },
  "E450": { name: "Difosfati", risk: "limited" },
  "E471": { name: "Mono- e digliceridi degli acidi grassi", risk: "limited" },
  "E472E": { name: "Esteri diacetiltartarici", risk: "limited" },
  "E950": { name: "Acesulfame K", risk: "limited" },
  "E955": { name: "Sucralosio", risk: "limited" },
  "E960": { name: "Glicosidi steviolici (Stevia)", risk: "limited" },
  "E965": { name: "Maltitolo", risk: "limited" },

  // A rischio (da evitare o limitare fortemente)
  "E102": { name: "Tartrazina", risk: "high" },
  "E104": { name: "Giallo di chinolina", risk: "high" },
  "E110": { name: "Giallo tramonto FCF", risk: "high" },
  "E122": { name: "Azorubina", risk: "high" },
  "E124": { name: "Ponceau 4R", risk: "high" },
  "E129": { name: "Rosso Allura AC", risk: "high" },
  "E171": { name: "Biossido di titanio", risk: "high" },
  "E211": { name: "Benzoato di sodio", risk: "high" },
  "E249": { name: "Nitrito di potassio", risk: "high" },
  "E250": { name: "Nitrito di sodio", risk: "high" },
  "E251": { name: "Nitrato di sodio", risk: "high" },
  "E252": { name: "Nitrato di potassio", risk: "high" },
  "E320": { name: "BHA (Butilidrossianisolo)", risk: "high" },
  "E321": { name: "BHT (Butilidrossitoluene)", risk: "high" },
  "E621": { name: "Glutammato monosodico", risk: "high" },
  "E951": { name: "Aspartame", risk: "high" }
};

function classifyAdditive(tag) {
  const code = String(tag).split(":").pop().toUpperCase().replace(/[^A-Z0-9]/g, "");
  const info = ADDITIVE_RISK[code];
  if (!info) {
    return { code, name: code, risk: "limited", label: "Rischio limitato / da verificare" };
  }
  const labels = {
    none: "Nessun rischio noto",
    limited: "Rischio limitato",
    high: "A rischio"
  };
  return { code, name: info.name, risk: info.risk, label: labels[info.risk] };
}
