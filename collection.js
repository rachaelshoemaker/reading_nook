
const COLLECTION_KEY = "readingNookMasterCollection";

const collectionGrid = document.getElementById("collectionGrid");
const collectionSearch = document.getElementById("collectionSearch");
const collectionStatus = document.getElementById("collectionStatus");
const collectionSeries = document.getElementById("collectionSeries");

function loadMasterCollection() {
  const catalog = Array.isArray(window.readingNookCatalog)
    ? window.readingNookCatalog : [];

  try {
    const saved = localStorage.getItem(COLLECTION_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (error) {
    console.warn("Could not load saved collection:", error);
  }

  const initial = catalog.map((book, index) => ({
    ...book,
    id: `catalog-${index + 1}`
  }));

  if (initial.length) {
    localStorage.setItem(COLLECTION_KEY, JSON.stringify(initial));
  }

  return initial;
}

let masterCollection = loadMasterCollection();

function statusClass(status) {
  return String(status || "").toLowerCase().replaceAll(" ", "-");
}

function escapeCollectionText(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function saveMasterCollection() {
  localStorage.setItem(COLLECTION_KEY, JSON.stringify(masterCollection));
}

function populateSeriesFilter() {
  const currentValue = collectionSeries.value || "All";

  const seriesNames = [...new Set(
    masterCollection.map(book => book.series || "Standalone / Not in a Series")
  )].sort((a, b) => a.localeCompare(b));

  collectionSeries.innerHTML =
    '<option value="All">All Series</option>' +
    seriesNames.map(series =>
      `<option value="${escapeCollectionText(series)}">${escapeCollectionText(series)}</option>`
    ).join("");

  collectionSeries.value = seriesNames.includes(currentValue)
    ? currentValue : "All";
}

function renderCollection() {
  const query = collectionSearch.value.trim().toLowerCase();
  const selectedStatus = collectionStatus.value;
  const selectedSeries = collectionSeries.value;

  const filtered = masterCollection.filter(book => {
    const series = book.series || "Standalone / Not in a Series";
    const searchable = `${book.title} ${book.author} ${series}`.toLowerCase();

    return searchable.includes(query) &&
      (selectedStatus === "All" || book.status === selectedStatus) &&
      (selectedSeries === "All" || series === selectedSeries);
  });

  document.getElementById("collectionCount").textContent =
    `${masterCollection.length.toLocaleString()} books`;

  const counts = ["Have Read", "To Be Read", "Owned", "Need to Purchase", "Preordered"];

  document.getElementById("collectionSummary").innerHTML =
    counts.map(status => {
      const count = masterCollection.filter(book => book.status === status).length;
      return `<div class="collection-count ${statusClass(status)}">
        <strong>${count}</strong><span>${status}</span>
      </div>`;
    }).join("");

  const grouped = {};

  filtered.forEach(book => {
    const series = book.series || "Standalone / Not in a Series";
    if (!grouped[series]) grouped[series] = [];
    grouped[series].push(book);
  });

  const sortedSeries = Object.keys(grouped).sort((a, b) =>
    a.localeCompare(b)
  );

  collectionGrid.innerHTML = sortedSeries.map(series => {
    const books = grouped[series].sort((a, b) =>
      a.title.localeCompare(b.title)
    );

    return `
      <section class="series-group">
        <div class="series-heading">
          <h3>${escapeCollectionText(series)}</h3>
          <span>${books.length} ${books.length === 1 ? "book" : "books"}</span>
        </div>
        <div class="collection-series-grid">
          ${books.map(book => `
            <article class="collection-card">
              <div class="collection-card-top">
                <span class="collection-status ${statusClass(book.status)}">
                  ${escapeCollectionText(book.status)}
                </span>
                ${book.releaseDate
                  ? `<span class="release-date">Release: ${escapeCollectionText(book.releaseDate)}</span>`
                  : ""}
              </div>
              <h3>${escapeCollectionText(book.title)}</h3>
              <p class="collection-author">
                ${escapeCollectionText(book.author || "Author not listed")}
              </p>
              <label class="collection-status-edit">
                Book status
                <select data-book-id="${escapeCollectionText(book.id)}"
                  aria-label="Update status for ${escapeCollectionText(book.title)}">
                  ${["Have Read", "To Be Read", "Owned", "Need to Purchase", "Preordered"]
                    .map(status => `<option ${book.status === status ? "selected" : ""}>${status}</option>`)
                    .join("")}
                </select>
              </label>
            </article>
          `).join("")}
        </div>
      </section>
    `;
  }).join("");

  document.getElementById("collectionEmpty").hidden = filtered.length !== 0;
}

collectionSearch.addEventListener("input", renderCollection);
collectionStatus.addEventListener("change", renderCollection);
collectionSeries.addEventListener("change", renderCollection);

collectionGrid.addEventListener("change", event => {
  const select = event.target.closest("select[data-book-id]");
  if (!select) return;

  const book = masterCollection.find(item => item.id === select.dataset.bookId);
  if (!book) return;

  book.status = select.value;
  saveMasterCollection();
  renderCollection();
});

populateSeriesFilter();
renderCollection();

