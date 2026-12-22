const STORAGE_KEY = "readingNookBooks";

const starterBooks = [
  { id: "starter-1", title: "Twilight", author: "Stephenie Meyer", genre: "Fantasy / Romance", status: "Finished", totalPages: 498, currentPage: 498, rating: 4, notes: "", cover: "" },
  { id: "starter-2", title: "The Hobbit", author: "J.R.R. Tolkien", genre: "Fantasy", status: "Want to Read", totalPages: 310, currentPage: 0, rating: 0, notes: "", cover: "" },
  { id: "starter-3", title: "Pride and Prejudice", author: "Jane Austen", genre: "Classic", status: "Want to Read", totalPages: 432, currentPage: 0, rating: 0, notes: "", cover: "" },
  { id: "starter-4", title: "To Kill a Mockingbird", author: "Harper Lee", genre: "Fiction", status: "Want to Read", totalPages: 336, currentPage: 0, rating: 0, notes: "", cover: "" }
];

const $ = (id) => document.getElementById(id);
const dialog = $("bookDialog");
const form = $("bookForm");
let books = loadBooks();

function loadBooks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(starterBooks));
      return [...starterBooks];
    }
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.map(normalizeBook) : [...starterBooks];
  } catch (error) {
    console.error("Could not load saved books:", error);
    return [...starterBooks];
  }
}

function normalizeBook(book) {
  return {
    id: String(book.id || crypto.randomUUID()),
    title: String(book.title || ""),
    author: String(book.author || ""),
    genre: String(book.genre || "Uncategorized"),
    status: ["Want to Read", "Currently Reading", "Finished"].includes(book.status) ? book.status : "Want to Read",
    totalPages: Math.max(0, Number(book.totalPages) || 0),
    currentPage: Math.max(0, Number(book.currentPage) || 0),
    rating: Math.min(5, Math.max(0, Number(book.rating) || 0)),
    notes: String(book.notes || ""),
    cover: String(book.cover || "")
  };
}

function saveBooks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

function safeCoverURL(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch { return ""; }
}

function render() {
  renderStats();
  renderFeatured();
  renderFilters();
  renderBooks();
}

function renderStats() {
  $("totalBooks").textContent = books.length;
  $("currentlyReading").textContent = books.filter(b => b.status === "Currently Reading").length;
  $("booksFinished").textContent = books.filter(b => b.status === "Finished").length;
  $("pagesRead").textContent = books.reduce((sum, b) => sum + Math.min(b.currentPage, b.totalPages || b.currentPage), 0).toLocaleString();
  $("bookCountLabel").textContent = `${books.length} ${books.length === 1 ? "book" : "books"}`;
}

function renderFeatured() {
  const book = books.find(b => b.status === "Currently Reading");
  const container = $("featuredBook");
  if (!book) {
    container.className = "featured-book empty-feature";
    container.innerHTML = `<div class="empty-icon">✧</div><div><h3>Your next adventure awaits.</h3><p>Add a book and set its status to “Currently Reading” to see it here.</p></div>`;
    return;
  }
  const percent = book.totalPages ? Math.min(100, Math.round(book.currentPage / book.totalPages * 100)) : 0;
  const cover = safeCoverURL(book.cover);
  container.className = "featured-book";
  container.innerHTML = `
    ${cover ? `<img class="featured-cover" src="${escapeHTML(cover)}" alt="Cover of ${escapeHTML(book.title)}">` : `<div class="featured-cover cover-placeholder" aria-hidden="true">✦</div>`}
    <div class="featured-info">
      <p class="eyebrow">PICK UP WHERE YOU LEFT OFF</p>
      <h3>${escapeHTML(book.title)}</h3>
      <p>by ${escapeHTML(book.author)} · ${book.totalPages ? `${book.currentPage} of ${book.totalPages} pages` : `${book.currentPage} pages logged`}</p>
      <div class="progress-row"><div class="progress-track"><div class="progress-fill" style="width:${percent}%"></div></div><span class="progress-text">${percent}% complete</span></div>
    </div>
    <div class="feature-actions"><button type="button" data-edit="${escapeHTML(book.id)}">Update Reading</button></div>`;
}

function renderFilters() {
  const select = $("genreFilter");
  const current = select.value;
  const genres = [...new Set(books.map(b => b.genre.trim()).filter(Boolean))].sort((a,b) => a.localeCompare(b));
  select.innerHTML = `<option value="All">All Genres</option>` + genres.map(g => `<option value="${escapeHTML(g)}">${escapeHTML(g)}</option>`).join("");
  select.value = genres.includes(current) ? current : "All";
}

function renderBooks() {
  const query = $("searchInput").value.trim().toLowerCase();
  const status = $("statusFilter").value;
  const genre = $("genreFilter").value;
  const filtered = books.filter(book =>
    `${book.title} ${book.author}`.toLowerCase().includes(query) &&
    (status === "All" || book.status === status) &&
    (genre === "All" || book.genre === genre)
  );
  $("bookGrid").innerHTML = filtered.map(bookCard).join("");
  $("noBooksMessage").hidden = filtered.length !== 0;
}

function bookCard(book) {
  const cover = safeCoverURL(book.cover);
  const percent = book.totalPages ? Math.min(100, Math.round(book.currentPage / book.totalPages * 100)) : 0;
  const statusClass = book.status === "Finished" ? "finished" : "";
  return `<article class="book-card">
    <div class="book-cover-wrap">
      ${cover ? `<img class="book-cover" src="${escapeHTML(cover)}" alt="Cover of ${escapeHTML(book.title)}" loading="lazy" onerror="this.outerHTML='<div class=&quot;book-cover-placeholder&quot;>✦</div>'">` : `<div class="book-cover-placeholder" aria-hidden="true">✦</div>`}
      <span class="status-pill ${statusClass}">${escapeHTML(book.status)}</span>
    </div>
    <div class="book-details">
      <h3>${escapeHTML(book.title)}</h3><p class="author">by ${escapeHTML(book.author)}</p>
      <p class="genre">${escapeHTML(book.genre || "Uncategorized")}</p>
      ${book.status === "Currently Reading" ? `<div class="card-progress"><div class="card-progress-top"><span>Reading progress</span><span>${percent}%</span></div><div class="progress-track"><div class="progress-fill" style="width:${percent}%"></div></div></div>` : ""}
      ${book.rating ? `<p class="rating" aria-label="${book.rating} out of 5 stars">${"★".repeat(book.rating)}${"☆".repeat(5-book.rating)}</p>` : ""}
      ${book.notes ? `<p class="note-preview">${escapeHTML(book.notes)}</p>` : ""}
      <div class="card-actions"><button type="button" data-edit="${escapeHTML(book.id)}">Edit</button><button type="button" class="delete-button" data-delete="${escapeHTML(book.id)}">Delete</button></div>
    </div>
  </article>`;
}

function openAddDialog() {
  form.reset();
  $("bookId").value = "";
  $("dialogTitle").textContent = "Add a Book";
  $("currentPageInput").value = "0";
  $("ratingInput").value = "0";
  dialog.showModal();
  $("titleInput").focus();
}

function openEditDialog(id) {
  const book = books.find(item => item.id === id);
  if (!book) return;
  $("dialogTitle").textContent = "Edit Book";
  $("bookId").value = book.id;
  $("titleInput").value = book.title;
  $("authorInput").value = book.author;
  $("genreInput").value = book.genre;
  $("statusInput").value = book.status;
  $("totalPagesInput").value = book.totalPages || "";
  $("currentPageInput").value = book.currentPage;
  $("ratingInput").value = String(book.rating);
  $("coverInput").value = book.cover;
  $("notesInput").value = book.notes;
  dialog.showModal();
}

function deleteBook(id) {
  const book = books.find(item => item.id === id);
  if (!book || !confirm(`Delete “${book.title}” from your bookshelf?`)) return;
  books = books.filter(item => item.id !== id);
  saveBooks();
  render();
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const totalPages = Math.max(0, Number($("totalPagesInput").value) || 0);
  let currentPage = Math.max(0, Number($("currentPageInput").value) || 0);
  if (totalPages && currentPage > totalPages) currentPage = totalPages;
  const status = $("statusInput").value;
  if (status === "Finished" && totalPages) currentPage = totalPages;
  const existingId = $("bookId").value;
  const book = normalizeBook({
    id: existingId || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    title: $("titleInput").value.trim(),
    author: $("authorInput").value.trim(),
    genre: $("genreInput").value.trim() || "Uncategorized",
    status,
    totalPages,
    currentPage,
    rating: Number($("ratingInput").value),
    cover: $("coverInput").value.trim(),
    notes: $("notesInput").value.trim()
  });
  if (!book.title || !book.author) return;
  const index = books.findIndex(item => item.id === existingId);
  if (index >= 0) books[index] = book;
  else books.unshift(book);
  saveBooks();
  dialog.close();
  render();
});

$("addBookBtn").addEventListener("click", openAddDialog);
$("closeDialog").addEventListener("click", () => dialog.close());
$("cancelDialog").addEventListener("click", () => dialog.close());
$("searchInput").addEventListener("input", renderBooks);
$("statusFilter").addEventListener("change", renderBooks);
$("genreFilter").addEventListener("change", renderBooks);
$("bookGrid").addEventListener("click", event => {
  const editButton = event.target.closest("[data-edit]");
  const deleteButton = event.target.closest("[data-delete]");
  if (editButton) openEditDialog(editButton.dataset.edit);
  if (deleteButton) deleteBook(deleteButton.dataset.delete);
});
$("featuredBook").addEventListener("click", event => {
  const button = event.target.closest("[data-edit]");
  if (button) openEditDialog(button.dataset.edit);
});

render();
