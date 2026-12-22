const COLLECTION_KEY = "readingNookMasterCollection";
const collectionGrid = document.getElementById("collectionGrid");
const collectionSearch = document.getElementById("collectionSearch");
const collectionStatus = document.getElementById("collectionStatus");

function loadMasterCollection() {
  const catalog = Array.isArray(window.readingNookCatalog)
    ? window.readingNookCatalog
    : [];

  try {
    const saved = localStorage.getItem(COLLECTION_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      // Use saved books only if the collection contains books.
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (error) {
    console.warn("Could not load saved master collection:", error);
  }

  // Import the catalog when no saved collection exists.
  const initial = catalog.map((book, index) => ({
    ...book,
    id: `catalog-${index + 1}`
  }));

  if (initial.length === 0) {
    console.error("Book catalog is empty or did not load.");
    return [];
  }

  localStorage.setItem(COLLECTION_KEY, JSON.stringify(initial));
  return initial;
}

let masterCollection = loadMasterCollection();

function statusClass(status) {
  return status.toLowerCase().replaceAll(" ", "-");
}

function escapeCollectionText(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function renderCollection() {
  const query = collectionSearch.value.trim().toLowerCase();
  const selectedStatus = collectionStatus.value;
  const filtered = masterCollection.filter(book => {
    const searchable = `${book.title} ${book.author} ${book.series}`.toLowerCase();
    return searchable.includes(query) && (selectedStatus === "All" || book.status === selectedStatus);
  });

  document.getElementById("collectionCount").textContent = `${masterCollection.length.toLocaleString()} books`;
  const counts = ["Have Read", "To Be Read", "Owned", "Need to Purchase", "Preordered"];
  document.getElementById("collectionSummary").innerHTML = counts.map(status => {
    const count = masterCollection.filter(book => book.status === status).length;
    return `<div class="collection-count ${statusClass(status)}"><strong>${count}</strong><span>${status}</span></div>`;
  }).join("");

  collectionGrid.innerHTML = filtered.map(book => `
    <article class="collection-card">
      <div class="collection-card-top">
        <span class="collection-status ${statusClass(book.status)}">${escapeCollectionText(book.status)}</span>
        ${book.releaseDate ? `<span class="release-date">Release: ${escapeCollectionText(book.releaseDate)}</span>` : ""}
      </div>
      <h3>${escapeCollectionText(book.title)}</h3>
      <p class="collection-author">${escapeCollectionText(book.author || "Author not listed")}</p>
      ${book.series ? `<p class="collection-series">${escapeCollectionText(book.series)}</p>` : ""}
      <label class="collection-status-edit">Book status
        <select data-book-id="${book.id}" aria-label="Update status for ${escapeCollectionText(book.title)}">
          ${["Have Read", "To Be Read", "Owned", "Need to Purchase", "Preordered"].map(status =>
            `<option ${book.status === status ? "selected" : ""}>${status}</option>`).join("")}
        </select>
      </label>
    </article>
  `).join("");

  document.getElementById("collectionEmpty").hidden = filtered.length !== 0;
}

collectionSearch.addEventListener("input", renderCollection);
collectionStatus.addEventListener("change", renderCollection);
collectionGrid.addEventListener("change", event => {
  const select = event.target.closest("select[data-book-id]");
  if (!select) return;
  const book = masterCollection.find(item => item.id === select.dataset.bookId);
  if (!book) return;
  book.status = select.value;
  saveMasterCollection();
  renderCollection();
});

function saveMasterCollection() {
  localStorage.setItem(COLLECTION_KEY, JSON.stringify(masterCollection));
}
renderCollection();
