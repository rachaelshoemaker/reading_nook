/* =====================================
   THE READING NOOK
   Stage 3: Add, edit, delete and display books
===================================== */

const STORAGE_KEY = "readingNookBooks";
const READING_GOAL = 20;

const starterBooks = [
    {
        id: "starter-1",
        title: "Twilight",
        author: "Stephenie Meyer",
        genre: "Fantasy",
        status: "Currently Reading",
        totalPages: 544,
        currentPage: 245,
        cover: "https://covers.openlibrary.org/b/isbn/9780316015844-L.jpg"
    },
    {
        id: "starter-2",
        title: "The Hobbit",
        author: "J.R.R. Tolkien",
        genre: "Fantasy",
        status: "Finished",
        totalPages: 310,
        currentPage: 310,
        cover: "https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg"
    },
    {
        id: "starter-3",
        title: "Pride and Prejudice",
        author: "Jane Austen",
        genre: "Romance",
        status: "Want to Read",
        totalPages: 432,
        currentPage: 0,
        cover: "https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg"
    },
    {
        id: "starter-4",
        title: "To Kill a Mockingbird",
        author: "Harper Lee",
        genre: "Fiction",
        status: "Finished",
        totalPages: 336,
        currentPage: 336,
        cover: "https://covers.openlibrary.org/b/isbn/9780061120084-L.jpg"
    }
];

const bookGrid = document.getElementById("bookGrid");
const bookModal = document.getElementById("bookModal");
const bookForm = document.getElementById("bookForm");
const modalTitle = document.getElementById("modalTitle");
const saveBookButton = document.getElementById("saveBookButton");
const formError = document.getElementById("formError");

const titleInput = document.getElementById("bookTitle");
const authorInput = document.getElementById("bookAuthor");
const genreInput = document.getElementById("bookGenre");
const statusInput = document.getElementById("bookStatus");
const totalPagesInput = document.getElementById("totalPages");
const currentPageInput = document.getElementById("currentPage");
const coverInput = document.getElementById("bookCover");
const bookIdInput = document.getElementById("bookId");

let books = loadBooks();

function loadBooks() {
    try {
        const savedBooks = localStorage.getItem(STORAGE_KEY);
        return savedBooks ? JSON.parse(savedBooks) : [...starterBooks];
    } catch (error) {
        console.error("Could not load saved books:", error);
        return [...starterBooks];
    }
}

function saveBooks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

function createId() {
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function getInitials(title) {
    return title.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
}

function getStatusClass(status) {
    if (status === "Currently Reading") return "reading";
    if (status === "Finished") return "finished";
    return "want";
}

function renderBooks() {
    const searchTerm = document.getElementById("bookSearch").value.trim().toLowerCase();
    const selectedGenre = document.getElementById("genreFilter").value;
    const selectedStatus = document.getElementById("statusFilter").value;

    const filteredBooks = books.filter(book => {
        const matchesSearch = book.title.toLowerCase().includes(searchTerm) ||
            book.author.toLowerCase().includes(searchTerm);
        const matchesGenre = selectedGenre === "all" || book.genre === selectedGenre;
        const matchesStatus = selectedStatus === "all" || book.status === selectedStatus;
        return matchesSearch && matchesGenre && matchesStatus;
    });

    bookGrid.innerHTML = filteredBooks.map(book => {
        const cover = book.cover
            ? `<img src="${escapeHTML(book.cover)}" alt="Cover of ${escapeHTML(book.title)}" onerror="this.style.display='none'; this.nextElementSibling.style.display='grid';">
               <div class="cover-placeholder" style="display:none">${escapeHTML(getInitials(book.title))}</div>`
            : `<div class="cover-placeholder">${escapeHTML(getInitials(book.title))}</div>`;

        return `
            <article class="book-card">
                <div class="book-cover">
                    ${cover}
                    <span class="book-status ${getStatusClass(book.status)}">${escapeHTML(book.status)}</span>
                </div>
                <div class="book-info">
                    <h3>${escapeHTML(book.title)}</h3>
                    <p>${escapeHTML(book.author)}</p>
                    <span class="genre-tag">${escapeHTML(book.genre)}</span>
                    ${book.totalPages ? `<p class="page-summary">${Number(book.currentPage) || 0} / ${Number(book.totalPages)} pages</p>` : ""}
                    <div class="book-actions">
                        <button type="button" data-action="edit" data-id="${escapeHTML(book.id)}">Edit</button>
                        <button type="button" class="delete-button" data-action="delete" data-id="${escapeHTML(book.id)}">Delete</button>
                    </div>
                </div>
            </article>
        `;
    }).join("");

    document.getElementById("emptyLibrary").classList.toggle("hidden", filteredBooks.length > 0);
    document.getElementById("libraryBookCount").textContent =
        `${books.length} ${books.length === 1 ? "book" : "books"}`;

    renderStatistics();
    renderFeaturedReading();
}

function renderStatistics() {
    const currentlyReading = books.filter(book => book.status === "Currently Reading").length;
    const finished = books.filter(book => book.status === "Finished").length;
    const progress = Math.min(100, Math.round((finished / READING_GOAL) * 100));

    document.getElementById("totalBooks").textContent = books.length;
    document.getElementById("currentlyReadingCount").textContent = currentlyReading;
    document.getElementById("finishedBooks").textContent = finished;
    document.getElementById("goalCount").textContent = `${finished} / ${READING_GOAL}`;
    document.getElementById("goalPercent").textContent = `${progress}%`;
    document.getElementById("goalDescription").textContent = `${finished} of ${READING_GOAL} books`;
}

function renderFeaturedReading() {
    const featuredContainer = document.getElementById("featuredReading");
    const book = books.find(item => item.status === "Currently Reading");

    if (!book) {
        featuredContainer.innerHTML = `<div class="empty-featured">You don't have a book in progress right now. Add one and set its status to "Currently Reading."</div>`;
        return;
    }

    const total = Number(book.totalPages) || 0;
    const current = Number(book.currentPage) || 0;
    const percent = total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0;
    const coverMarkup = book.cover
        ? `<img src="${escapeHTML(book.cover)}" alt="Cover of ${escapeHTML(book.title)}">`
        : `<div class="cover-placeholder">${escapeHTML(getInitials(book.title))}</div>`;

    featuredContainer.innerHTML = `
        <div class="reading-card">
            <div class="featured-cover">${coverMarkup}</div>
            <div class="reading-details">
                <span class="status-label">CURRENTLY READING</span>
                <h3>${escapeHTML(book.title)}</h3>
                <p class="book-author">${escapeHTML(book.author)}</p>
                <p class="book-description">${escapeHTML(book.genre)} · Your next reading adventure.</p>
                <div class="progress-heading">
                    <span>Reading progress</span>
                    <strong>${percent}%</strong>
                </div>
                <div class="progress-bar"><div class="progress-fill" style="width:${percent}%"></div></div>
                <p class="page-count">${total ? `${current} of ${total} pages` : "Add page details by editing this book."}</p>
                <button class="featured-edit-button" type="button" data-action="edit" data-id="${escapeHTML(book.id)}">Update book details</button>
            </div>
            <div class="reading-decoration">✦</div>
        </div>
    `;
}

function openModal(book = null) {
    bookForm.reset();
    formError.textContent = "";
    bookIdInput.value = "";

    if (book) {
        modalTitle.textContent = "Edit Book";
        saveBookButton.textContent = "Save Changes";
        bookIdInput.value = book.id;
        titleInput.value = book.title;
        authorInput.value = book.author;
        genreInput.value = book.genre;
        statusInput.value = book.status;
        totalPagesInput.value = book.totalPages || "";
        currentPageInput.value = book.currentPage || 0;
        coverInput.value = book.cover || "";
    } else {
        modalTitle.textContent = "Add a Book";
        saveBookButton.textContent = "Add to Library";
        statusInput.value = "Want to Read";
        currentPageInput.value = 0;
    }

    bookModal.classList.remove("hidden");
    document.body.classList.add("modal-open");
    titleInput.focus();
}

function closeModal() {
    bookModal.classList.add("hidden");
    document.body.classList.remove("modal-open");
    bookForm.reset();
    formError.textContent = "";
}

function handleBookSubmit(event) {
    event.preventDefault();
    formError.textContent = "";

    const title = titleInput.value.trim();
    const author = authorInput.value.trim();
    const totalPages = Number(totalPagesInput.value) || 0;
    let currentPage = Number(currentPageInput.value) || 0;

    if (!title || !author) {
        formError.textContent = "Please enter both a book title and author.";
        return;
    }

    if (totalPages > 0 && currentPage > totalPages) {
        formError.textContent = "Current page cannot be greater than total pages.";
        return;
    }

    const status = statusInput.value;
    if (status === "Finished" && totalPages > 0) currentPage = totalPages;

    const bookData = {
        title,
        author,
        genre: genreInput.value,
        status,
        totalPages,
        currentPage,
        cover: coverInput.value.trim()
    };

    const existingId = bookIdInput.value;
    if (existingId) {
        books = books.map(book => book.id === existingId ? { ...book, ...bookData } : book);
    } else {
        books.push({ id: createId(), ...bookData });
    }

    saveBooks();
    renderBooks();
    closeModal();
}

function deleteBook(bookId) {
    const book = books.find(item => item.id === bookId);
    if (!book) return;

    if (confirm(`Remove "${book.title}" from your library?`)) {
        books = books.filter(item => item.id !== bookId);
        saveBooks();
        renderBooks();
    }
}

document.getElementById("addBookButton").addEventListener("click", () => openModal());
document.getElementById("closeModalButton").addEventListener("click", closeModal);
document.getElementById("cancelButton").addEventListener("click", closeModal);
bookForm.addEventListener("submit", handleBookSubmit);

bookModal.addEventListener("click", event => {
    if (event.target === bookModal) closeModal();
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !bookModal.classList.contains("hidden")) closeModal();
});

bookGrid.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const book = books.find(item => item.id === button.dataset.id);
    if (!book) return;

    if (button.dataset.action === "edit") openModal(book);
    if (button.dataset.action === "delete") deleteBook(book.id);
});

document.getElementById("featuredReading").addEventListener("click", event => {
    const button = event.target.closest("button[data-action='edit']");
    if (!button) return;
    const book = books.find(item => item.id === button.dataset.id);
    if (book) openModal(book);
});

document.getElementById("bookSearch").addEventListener("input", renderBooks);
document.getElementById("genreFilter").addEventListener("change", renderBooks);
document.getElementById("statusFilter").addEventListener("change", renderBooks);

// Show the starter books on a first visit, then keep the user's saved library.
if (!localStorage.getItem(STORAGE_KEY)) {
    saveBooks();
}
renderBooks();
