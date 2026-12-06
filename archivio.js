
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

  function formatCell(value) {
    const text = escapeHtml(value || "Non disponibile");
    return text.replace(/\r?\n/g, "<br>");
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
      `Inserisci la nuova porzione per "${record.name}" in grammi o ml:`,
      record.portion || "100"
    );

    if (answer === null) return;

    const portion = Number(String(answer).replace(",", "."));

    if (!Number.isFinite(portion) || portion < 1 || portion > 2000) {
      alert("Inserisci una quantità compresa tra 1 e 2000 grammi o ml.");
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
              <small>Porzione: ${escapeHtml(record.portion || "100")} g/ml</small>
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

  function renderComparison() {
    const chosen = records.filter(record => selectedIds.has(record.id));

    if (chosen.length !== 2) return;

    const [a, b] = chosen;
    const container = $("comparison");

    // Riunisce le voci nutrizionali dei due prodotti.
    // In questo modo vengono mostrate anche eventuali voci
    // presenti in un prodotto ma non nell'altro.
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
        ? `<strong>${escapeHtml(metricA.portionValue)}</strong>
           <small>${escapeHtml(metricA.detail)}</small>`
        : "Non disponibile";

      const valueB = metricB
        ? `<strong>${escapeHtml(metricB.portionValue)}</strong>
           <small>${escapeHtml(metricB.detail)}</small>`
        : "Non disponibile";

      return `
        <tr>
          <th>${escapeHtml(name)}</th>
          <td>${valueA}</td>
          <td>${valueB}</td>
        </tr>`;
    }).join("");

    const infoRows = `
      <tr class="comparison-section">
        <th colspan="3">Valutazioni e informazioni</th>
      </tr>
      <tr>
        <th>Indicatori</th>
        <td>${formatCell(a.trafficLights)}</td>
        <td>${formatCell(b.trafficLights)}</td>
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
        I valori nutrizionali e le valutazioni sono riferiti alla porzione
        indicata per ciascun prodotto.
      </p>

      <div class="comparison-scroll">
        <table class="comparison-table">
          <thead>
            <tr>
              <th>Voce</th>
              <th>
                ${escapeHtml(a.name)}
                <small>${escapeHtml(a.brand)}</small>
                <small>${escapeHtml(a.supermarket)}</small>
                <small>Porzione: ${escapeHtml(a.portion || "100")} g/ml</small>
              </th>
              <th>
                ${escapeHtml(b.name)}
                <small>${escapeHtml(b.brand)}</small>
                <small>${escapeHtml(b.supermarket)}</small>
                <small>Porzione: ${escapeHtml(b.portion || "100")} g/ml</small>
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
