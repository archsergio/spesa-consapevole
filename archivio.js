
"use strict";

(() => {
  const $ = id => document.getElementById(id);
  const DB_NAME = "spesa-consapevole-archivio";
  const DB_VERSION = 1;
  const STORE_NAME = "prodotti";

  let db = null;
  let records = [];
  let selectedIds = new Set();

  function openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const database = request.result;

        if (!database.objectStoreNames.contains(STORE_NAME)) {
          const store = database.createObjectStore(STORE_NAME, {
            keyPath: "id"
          });

          store.createIndex("barcode", "barcode", { unique: false });
          store.createIndex("store", "supermarket", { unique: false });
          store.createIndex("name", "name", { unique: false });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  function transaction(mode = "readonly") {
    return db.transaction(STORE_NAME, mode).objectStore(STORE_NAME);
  }

  function getAll() {
    return new Promise((resolve, reject) => {
      const request = transaction().getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  function saveRecord(record) {
    return new Promise((resolve, reject) => {
      const request = transaction("readwrite").put(record);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  function deleteRecord(id) {
    return new Promise((resolve, reject) => {
      const request = transaction("readwrite").delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char]));
  }

  // Separa correttamente i paragrafi anche quando il testo salvato
  // contiene una sola interruzione di riga o nessuna separazione.
  function formatCell(value) {
    let raw = String(value ?? "").trim();

    if (!raw) return "Non disponibile";

    raw = raw
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .replace(/\u00a0/g, " ");

    // Ogni interruzione di riga diventa un separatore di paragrafo.
    let paragraphs = raw
      .split(/\n+/)
      .map(part => part.replace(/\s+/g, " ").trim())
      .filter(Boolean);

    // Se il testo è stato salvato senza interruzioni,
    // riconosce le frasi che iniziano dopo un punto.
    paragraphs = paragraphs.flatMap(paragraph =>
      paragraph.split(/(?<=[.!?])\s*(?=[A-ZÀ-Ú])/u)
        .map(part => part.trim())
        .filter(Boolean)
    );

    // Riconosce anche le intestazioni informative quando
    // il database le ha concatenate al testo precedente.
    const paragraphStarts = [
      /Di questi,/gi,
      /La porzione apporta/gi,
      /La risposta glicemica/gi,
      /Zuccheri aggiunti dichiarati:/gi,
      /Zuccheri totali:/gi,
      /Grassi saturi:/gi,
      /Energia:/gi,
      /Per gli alimenti solidi,/gi,
      /Per le bevande analcoliche,/gi,
      /Classificazione NOVA/gi,
      /Gradazione alcolica:/gi,
      /Il contenuto di alcol/gi,
      /Numero di additivi registrati:/gi,
      /Il database non segnala/gi,
      /Informazioni sugli additivi/gi,
      /Additivi individuati nel database:/gi,
      /Ingredienti riportati da Open Food Facts/gi,
      /Allergeni UE registrati/gi,
      /Altre sostanze segnalate/gi,
      /Possibili tracce registrate:/gi,
      /Possibili tracce:/gi,
      /Le informazioni sugli allergeni/gi,
      /Nota sul glutine:/gi,
      /Analisi degli ingredienti:/gi,
      /Il database segnala/gi,
      /Il database classifica/gi,
      /La classificazione vegana/gi,
      /La classificazione vegetariana/gi,
      /Traduzione automatica parziale/gi
    ];

    paragraphs = paragraphs.flatMap(paragraph => {
      let parts = [paragraph];

      for (const pattern of paragraphStarts) {
        parts = parts.flatMap(part => {
          const regex = new RegExp(pattern.source, pattern.flags);
          const matches = [...part.matchAll(regex)];

          if (matches.length === 0) return [part];

          const result = [];
          let start = 0;

          for (const match of matches) {
            if (match.index > start) {
              result.push(part.slice(start, match.index).trim());
            }

            start = match.index;
          }

          if (start < part.length) {
            result.push(part.slice(start).trim());
          }

          return result.filter(Boolean);
        });
      }

      return parts;
    });

    return paragraphs
      .filter(Boolean)
      .map(paragraph => {
        const text = escapeHtml(paragraph);
        return `<p style="margin:0 0 12px;line-height:1.5;">${text}</p>`;
      })
      .join("");
  }

  function getPortionUnit(record) {
    const unit = String(record?.sourceData?.product_quantity_unit || "")
      .trim()
      .toLowerCase();

    if (unit === "ml") return "ml";
    if (unit === "g") return "g";

    const categories = record?.sourceData?.categories_tags || [];
    const categoryText = categories.join(" ").toLowerCase();

    return /beverages|drinks|waters|juices|milks|soft-drinks|tea|coffee/.test(categoryText)
      ? "ml"
      : "g";
  }

  function dateLabel(value) {
    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? "Data non disponibile"
      : date.toLocaleDateString("it-IT");
  }

  function getCurrentSnapshot() {
    const name = $("name")?.textContent.trim();
    const result = $("result");

    if (!name || !result || result.classList.contains("hidden")) {
      throw new Error("Prima cerca o inquadra un prodotto.");
    }

    const metrics = [...document.querySelectorAll("#metrics .metric")].map(item => {
      const small = item.querySelectorAll("small");
      const bold = item.querySelector("b");

      return {
        name: small[0]?.textContent.trim() || "",
        portionValue: bold?.textContent.trim() || "",
        detail: small[1]?.textContent.trim() || ""
      };
    });

    const barcode = $("barcode")?.value.trim() || "";
    const supermarket = $("supermarket")?.value.trim() || "";

    if (!supermarket) {
      throw new Error("Indica il supermercato prima di salvare il prodotto.");
    }

    return {
      id: makeId(),
      barcode,
      name,
      brand: $("brand")?.textContent.trim() || "",
      supermarket,
      savedAt: new Date().toISOString(),
      portion: $("portion")?.value || "100",
      metrics,
      trafficLights: $("trafficLights")?.innerText || "",
      diabetes: $("diabetes")?.innerText || "",
      liver: $("liver")?.innerText || "",
      ingredients: $("ingredients")?.innerText || "",
      sourceData: window.getCurrentProductSourceData
        ? window.getCurrentProductSourceData()
        : null
    };
  }

  function makeId() {
    if (crypto.randomUUID) return crypto.randomUUID();
    return Date.now() + "-" + Math.random().toString(16).slice(2);
  }

  async function saveCurrentProduct() {
    const message = $("saveMessage");

    try {
      const record = getCurrentSnapshot();
      await saveRecord(record);

      message.textContent = "Prodotto salvato nell'archivio.";
      await refreshArchive();

    } catch (error) {
      message.textContent =
        error.message || "Non è stato possibile salvare il prodotto.";
    }
  }

  async function editPortion(id) {
    const record = records.find(item => item.id === id);

    if (!record) return;

    const answer = prompt(
      `Inserisci la nuova porzione per "${record.name}" in ${getPortionUnit(record)}:`,
      record.portion || "100"
    );

    if (answer === null) return;

    const portion = Number(String(answer).replace(",", "."));

    if (!Number.isFinite(portion) || portion < 1 || portion > 2000) {
      alert(`Inserisci una quantità compresa tra 1 e 2000 ${getPortionUnit(record)}.`);
      return;
    }

    const button = [...document.querySelectorAll("[data-edit]")]
      .find(item => item.dataset.edit === id);

    if (button) {
      button.disabled = true;
      button.textContent = "Aggiorno…";
    }

    try {
      let sourceData = record.sourceData;

      if (!sourceData) {
        if (!record.barcode) {
          throw new Error(
            "Questo prodotto non contiene i dati originali e non ha un codice a barre valido. Cerca nuovamente il prodotto per poterlo aggiornare."
          );
        }

        if (typeof window.fetchProductSourceData !== "function") {
          throw new Error("Funzione di aggiornamento non disponibile.");
        }

        sourceData = await window.fetchProductSourceData(record.barcode);
      }

      if (typeof window.evaluateProductForArchive !== "function") {
        throw new Error("Funzione di ricalcolo non disponibile.");
      }

      const evaluation = window.evaluateProductForArchive(
        sourceData,
        portion
      );

      const updatedRecord = {
        ...record,
        portion: String(portion),
        metrics: evaluation.metrics,
        trafficLights: evaluation.trafficLights,
        diabetes: evaluation.diabetes,
        liver: evaluation.liver,
        ingredients: evaluation.ingredients,
        sourceData
      };

      await saveRecord(updatedRecord);
      await refreshArchive();

      $("archiveMessage").textContent =
        `Porzione aggiornata per "${record.name}". Valori e valutazioni sono stati ricalcolati.`;

    } catch (error) {
      alert(error.message || "Non è stato possibile aggiornare la porzione.");

      if (button) {
        button.disabled = false;
        button.textContent = "Modifica porzione";
      }
    }
  }

  function getFilteredRecords() {
    const query = ($("archiveSearch")?.value || "").trim().toLowerCase();
    const store = $("storeFilter")?.value || "";

    return records.filter(record => {
      const text = [
        record.name,
        record.brand,
        record.barcode,
        record.supermarket
      ].join(" ").toLowerCase();

      return (!query || text.includes(query)) &&
        (!store || record.supermarket === store);
    });
  }

  function updateStoreFilter() {
    const select = $("storeFilter");
    const previous = select.value;

    const stores = [...new Set(
      records.map(record => record.supermarket).filter(Boolean)
    )].sort((a, b) => a.localeCompare(b, "it"));

    select.innerHTML =
      '<option value="">Tutti i supermercati</option>' +
      stores.map(store =>
        `<option value="${escapeHtml(store)}">${escapeHtml(store)}</option>`
      ).join("");

    if (stores.includes(previous)) select.value = previous;
  }

  function renderArchive() {
    const container = $("archiveList");
    const filtered = getFilteredRecords();

    if (!filtered.length) {
      container.innerHTML =
        '<p class="muted">Nessun prodotto trovato nell’archivio.</p>';
      return;
    }

    container.innerHTML = filtered.map(record => {
      const checked = selectedIds.has(record.id) ? "checked" : "";

      return `
        <article class="archive-item">
          <label class="archive-select">
            <input type="checkbox"
              data-select="${escapeHtml(record.id)}"
              ${checked}>
            <span>
              <strong>${escapeHtml(record.name)}</strong>
              <small>${escapeHtml(record.brand)}</small>
              <small>Supermercato: ${escapeHtml(record.supermarket)}</small>
              <small>Salvato il ${dateLabel(record.savedAt)}</small>
              <small>Porzione: ${escapeHtml(record.portion || "100")} ${getPortionUnit(record)}</small>
              ${record.barcode
                ? `<small>Codice: ${escapeHtml(record.barcode)}</small>`
                : ""}
            </span>
          </label>

          <div class="archive-actions">
            <button type="button"
              class="secondary archive-edit"
              data-edit="${escapeHtml(record.id)}">
              Modifica porzione
            </button>

            <button type="button"
              class="secondary archive-delete"
              data-delete="${escapeHtml(record.id)}">
              Elimina
            </button>
          </div>
        </article>
      `;
    }).join("");

    container.querySelectorAll("[data-select]").forEach(input => {
      input.addEventListener("change", () => {
        const id = input.dataset.select;

        if (input.checked) {
          selectedIds.add(id);
        } else {
          selectedIds.delete(id);
        }

        updateCompareButton();
      });
    });

    container.querySelectorAll("[data-edit]").forEach(button => {
      button.addEventListener("click", () => {
        editPortion(button.dataset.edit);
      });
    });

    container.querySelectorAll("[data-delete]").forEach(button => {
      button.addEventListener("click", async () => {
        const id = button.dataset.delete;

        if (!confirm("Vuoi eliminare questo prodotto dall'archivio?")) return;

        try {
          await deleteRecord(id);
          selectedIds.delete(id);
          await refreshArchive();

          $("archiveMessage").textContent = "Prodotto eliminato.";

        } catch {
          $("archiveMessage").textContent =
            "Errore durante l'eliminazione.";
        }
      });
    });

    updateCompareButton();
  }

  function updateCompareButton() {
    const count = selectedIds.size;
    $("compareButton").disabled = count !== 2;

    $("selectionMessage").textContent =
      count === 0
        ? "Seleziona due prodotti per confrontarli."
        : count === 1
          ? "Seleziona ancora un prodotto."
          : count === 2
            ? "Due prodotti selezionati: puoi confrontarli."
            : "Puoi selezionare soltanto due prodotti.";
  }

  async function refreshArchive() {
    records = await getAll();

    records.sort((a, b) =>
      new Date(b.savedAt) - new Date(a.savedAt)
    );

    updateStoreFilter();
    renderArchive();
  }

  function getAssessment(record, condition) {
    const neutral = {
      level: 0,
      label: "Non valutato",
      color: "#59645e",
      background: "#edf0ee"
    };

    const headings = [
      "Diabete tipo 2",
      "Fegato grasso",
      "Indicatori orientativi"
    ];

    const normalize = value => String(value || "")
      .replace(/\u00a0/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    const text = normalize(record?.trafficLights);

    if (!text) return neutral;

    const escapeRegExp = value =>
      value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    function findHeading(source, heading) {
      const flexibleHeading = escapeRegExp(heading)
        .replace(/\\ /g, "\\s+");

      const pattern = new RegExp(
        "(^|[^a-zà-ù])(" + flexibleHeading + ")(?=$|[^a-zà-ù])",
        "i"
      );

      return pattern.exec(source);
    }

    const requestedHeading = headings.find(
      heading => heading.toLocaleLowerCase("it-IT") ===
        condition.toLocaleLowerCase("it-IT")
    );

    if (!requestedHeading) return neutral;

    const headingMatch = findHeading(text, requestedHeading);

    if (!headingMatch) return neutral;

    const sectionStart =
      headingMatch.index + headingMatch[0].length;

    const remainingText = text.slice(sectionStart);

    let sectionEnd = remainingText.length;

    for (const heading of headings) {
      if (heading === requestedHeading) continue;

      const nextHeading = findHeading(remainingText, heading);

      if (nextHeading && nextHeading.index < sectionEnd) {
        sectionEnd = nextHeading.index;
      }
    }

    const section = remainingText.slice(0, sectionEnd);
    const judgment = section.match(/\b(verde|giallo|rosso)\b/i);

    if (!judgment) return neutral;

    const color = judgment[1].toLowerCase();

    if (color === "verde") {
      return {
        level: 3,
        label: "Favorevole",
        color: "#176b45",
        background: "#e5f4eb"
      };
    }

    if (color === "giallo") {
      return {
        level: 2,
        label: "Intermedio",
        color: "#8a6100",
        background: "#fff3d3"
      };
    }

    if (color === "rosso") {
      return {
        level: 1,
        label: "Da limitare",
        color: "#a52b2b",
        background: "#fde9e7"
      };
    }

    return neutral;
  }

  function assessmentBadge(record, condition) {
    const assessment = getAssessment(record, condition);

    return `
      <span style="
        display:inline-block;
        padding:5px 9px;
        border-radius:7px;
        background:${assessment.background};
        color:${assessment.color};
        font-weight:700;
        font-size:.88rem;
      ">
        ${assessment.label}
      </span>
    `;
  }

  function getOverallComparison(a, b) {
    const aDiabetes = getAssessment(a, "Diabete tipo 2").level;
    const bDiabetes = getAssessment(b, "Diabete tipo 2").level;
    const aLiver = getAssessment(a, "Fegato grasso").level;
    const bLiver = getAssessment(b, "Fegato grasso").level;

    if (!aDiabetes || !bDiabetes || !aLiver || !bLiver) {
      return {
        text: "Confronto non conclusivo",
        detail: "Una o più valutazioni non sono disponibili."
      };
    }

    const aBetter =
      aDiabetes >= bDiabetes &&
      aLiver >= bLiver &&
      (aDiabetes > bDiabetes || aLiver > bLiver);

    const bBetter =
      bDiabetes >= aDiabetes &&
      bLiver >= aLiver &&
      (bDiabetes > aDiabetes || bLiver > aLiver);

    if (aBetter) {
      return {
        text: `Maggiore compatibilità: ${a.name}`,
        detail: "Le valutazioni sono almeno altrettanto favorevoli su entrambe le condizioni e migliori su almeno una."
      };
    }

    if (bBetter) {
      return {
        text: `Maggiore compatibilità: ${b.name}`,
        detail: "Le valutazioni sono almeno altrettanto favorevoli su entrambe le condizioni e migliori su almeno una."
      };
    }

    if (aDiabetes === bDiabetes && aLiver === bLiver) {
      return {
        text: "Compatibilità simile",
        detail: "Le valutazioni per le due condizioni sono uguali."
      };
    }

    return {
      text: "Nessun vincitore netto",
      detail: "Le valutazioni differiscono tra le due condizioni. Conviene esaminare il confronto dettagliato."
    };
  }

  function renderComparison() {
    const chosen = records.filter(record => selectedIds.has(record.id));

    if (chosen.length !== 2) return;

    const [a, b] = chosen;
    const container = $("comparison");

    const metricNames = [
      ...new Set([
        ...(a.metrics || []).map(metric => metric.name),
        ...(b.metrics || []).map(metric => metric.name)
      ])
    ];

    const metricRows = metricNames.map(name => {
      const metricA = (a.metrics || []).find(item => item.name === name);
      const metricB = (b.metrics || []).find(item => item.name === name);

      const valueA = metricA
        ? `<strong style="display:block;margin-bottom:4px;">${escapeHtml(metricA.portionValue)}</strong>
           <small style="display:block;line-height:1.45;">${escapeHtml(metricA.detail)}</small>`
        : "Non disponibile";

      const valueB = metricB
        ? `<strong style="display:block;margin-bottom:4px;">${escapeHtml(metricB.portionValue)}</strong>
           <small style="display:block;line-height:1.45;">${escapeHtml(metricB.detail)}</small>`
        : "Non disponibile";

      return `
        <tr>
          <th>${escapeHtml(name)}</th>
          <td>${valueA}</td>
          <td>${valueB}</td>
        </tr>`;
    }).join("");

    const overall = getOverallComparison(a, b);

    const infoRows = `
      <tr class="comparison-section">
        <th colspan="3">Valutazioni e informazioni</th>
      </tr>
      <tr>
        <th>Diabete tipo 2</th>
        <td>${formatCell(a.diabetes)}</td>
        <td>${formatCell(b.diabetes)}</td>
      </tr>
      <tr>
        <th>Fegato grasso</th>
        <td>${formatCell(a.liver)}</td>
        <td>${formatCell(b.liver)}</td>
      </tr>
      <tr>
        <th>Ingredienti</th>
        <td>${formatCell(a.ingredients)}</td>
        <td>${formatCell(b.ingredients)}</td>
      </tr>`;

    container.innerHTML = `
      <h2>Confronto dei prodotti</h2>

      <p class="hint">
        Le valutazioni sono riferite alle porzioni indicate per ciascun prodotto.
      </p>

      <div style="
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:10px;
        margin:14px 0;
      ">
        <div style="
          min-width:0;
          padding:12px;
          border:1px solid #dce7e1;
          border-radius:10px;
          background:#f3f7f4;
        ">
          <strong style="display:block;overflow-wrap:anywhere;">
            ${escapeHtml(a.name)}
          </strong>
          <small style="display:block;color:#63736b;margin:4px 0 12px;">
            ${escapeHtml(a.supermarket)} · ${escapeHtml(a.portion || "100")} ${getPortionUnit(a)}
          </small>

          <div style="margin-bottom:10px;">
            <small style="display:block;margin-bottom:5px;">Diabete tipo 2</small>
            ${assessmentBadge(a, "Diabete tipo 2")}
          </div>

          <div>
            <small style="display:block;margin-bottom:5px;">Fegato grasso</small>
            ${assessmentBadge(a, "Fegato grasso")}
          </div>
        </div>

        <div style="
          min-width:0;
          padding:12px;
          border:1px solid #dce7e1;
          border-radius:10px;
          background:#f3f7f4;
        ">
          <strong style="display:block;overflow-wrap:anywhere;">
            ${escapeHtml(b.name)}
          </strong>
          <small style="display:block;color:#63736b;margin:4px 0 12px;">
            ${escapeHtml(b.supermarket)} · ${escapeHtml(b.portion || "100")} ${getPortionUnit(b)}
          </small>

          <div style="margin-bottom:10px;">
            <small style="display:block;margin-bottom:5px;">Diabete tipo 2</small>
            ${assessmentBadge(b, "Diabete tipo 2")}
          </div>

          <div>
            <small style="display:block;margin-bottom:5px;">Fegato grasso</small>
            ${assessmentBadge(b, "Fegato grasso")}
          </div>
        </div>
      </div>

      <div style="
        padding:12px;
        border:1px solid #dce7e1;
        border-radius:10px;
        margin:12px 0 18px;
      ">
        <strong>${escapeHtml(overall.text)}</strong>
        <p style="margin:6px 0 0;font-size:.88rem;">
          ${escapeHtml(overall.detail)}
        </p>
      </div>

      <details>
        <summary style="
          cursor:pointer;
          font-weight:700;
          padding:10px 0;
        ">
          Apri il confronto dettagliato
        </summary>

        <p class="hint">
          I valori nutrizionali sono riferiti alla porzione indicata per ciascun prodotto.
        </p>

        <div class="comparison-scroll">
          <table class="comparison-table" style="
            table-layout:fixed;
            width:100%;
            min-width:650px;
          ">
            <colgroup>
              <col style="width:25%">
              <col style="width:37.5%">
              <col style="width:37.5%">
            </colgroup>

            <thead>
              <tr>
                <th>Voce</th>
                <th>
                  ${escapeHtml(a.name)}
                  <small>${escapeHtml(a.brand)}</small>
                  <small>${escapeHtml(a.supermarket)}</small>
                  <small>Porzione: ${escapeHtml(a.portion || "100")} ${getPortionUnit(a)}</small>
                </th>
                <th>
                  ${escapeHtml(b.name)}
                  <small>${escapeHtml(b.brand)}</small>
                  <small>${escapeHtml(b.supermarket)}</small>
                  <small>Porzione: ${escapeHtml(b.portion || "100")} ${getPortionUnit(b)}</small>
                </th>
              </tr>
            </thead>

            <tbody>
              <tr class="comparison-section">
                <th colspan="3">Valori nutrizionali</th>
              </tr>

              ${metricRows}

              ${infoRows}
            </tbody>
          </table>
        </div>

        <p class="warning">
          Il confronto aiuta a leggere le differenze tra i prodotti,
          ma non individua un vincitore assoluto e non sostituisce
          il parere del medico. Le porzioni possono essere diverse:
          controlla sempre le quantità riportate nelle intestazioni.
        </p>
      </details>

      <button type="button" class="secondary" id="closeComparison">
        Chiudi confronto
      </button>
    `;

    container.classList.remove("hidden");

    $("closeComparison").addEventListener("click", () => {
      container.classList.add("hidden");
      container.innerHTML = "";
    });

    container.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function exportArchive() {
    const data = {
      app: "Spesa Consapevole",
      formatVersion: 1,
      exportedAt: new Date().toISOString(),
      products: records
    };

    const blob = new Blob(
      [JSON.stringify(data, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "spesa-consapevole-backup.json";
    link.click();

    URL.revokeObjectURL(url);
    $("archiveMessage").textContent = "Backup preparato.";
  }

  async function importArchive(file) {
    if (!file) return;

    try {
      const text = await file.text();
      const data = JSON.parse(text);

      if (
        data.app !== "Spesa Consapevole" ||
        data.formatVersion !== 1 ||
        !Array.isArray(data.products)
      ) {
        throw new Error("Il file non è un backup valido di Spesa Consapevole.");
      }

      if (!confirm(
        `Il backup contiene ${data.products.length} prodotti. Vuoi importarli? I prodotti già presenti non verranno cancellati.`
      )) return;

      let imported = 0;

      for (const item of data.products) {
        if (
          !item ||
          typeof item.id !== "string" ||
          typeof item.name !== "string" ||
          !Array.isArray(item.metrics)
        ) continue;

        await saveRecord(item);
        imported++;
      }

      await refreshArchive();

      $("archiveMessage").textContent =
        `Importazione completata: ${imported} prodotti aggiunti o aggiornati.`;

    } catch (error) {
      $("archiveMessage").textContent =
        error.message || "Non è stato possibile importare il backup.";
    }

    $("importFile").value = "";
  }

  async function init() {
    try {
      if (!("indexedDB" in window)) {
        throw new Error("Questo browser non supporta l'archivio locale.");
      }

      db = await openDatabase();
      await refreshArchive();

      document.addEventListener("click", event => {
        if (event.target.closest("#saveProduct")) {
          saveCurrentProduct();
        }
      });

      $("archiveSearch").addEventListener("input", renderArchive);
      $("storeFilter").addEventListener("change", renderArchive);
      $("compareButton").addEventListener("click", renderComparison);
      $("exportButton").addEventListener("click", exportArchive);

      $("importFile").addEventListener("change", event => {
        importArchive(event.target.files[0]);
      });

      $("archiveStatus").textContent =
        "Archivio locale pronto. I prodotti restano memorizzati su questo dispositivo e in questo browser.";

    } catch (error) {
      $("archiveStatus").textContent =
        error.message || "Impossibile inizializzare l'archivio.";
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
