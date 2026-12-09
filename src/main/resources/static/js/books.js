const BOOKS_API = '/api/books';
const CATEGORIES_API = '/api/categories';
const PAGE_SIZE = 6;

let allBooks = [];
let categories = [];
let currentPage = 1;
let deleteTargetId = null;

let bookModalInstance = null;
let viewModalInstance = null;
let deleteModalInstance = null;

document.addEventListener('DOMContentLoaded', async () => {
    bookModalInstance = new bootstrap.Modal(document.getElementById('bookModal'));
    viewModalInstance = new bootstrap.Modal(document.getElementById('viewBookModal'));
    deleteModalInstance = new bootstrap.Modal(document.getElementById('deleteBookModal'));

    bindEvents();
    await loadCategoriesDropdown();
    await loadBooks();
});

function bindEvents() {
    document.getElementById('openAddBookBtn').addEventListener('click', openAddModal);
    document.getElementById('bookForm').addEventListener('submit', handleFormSubmit);
    document.getElementById('confirmDeleteBookBtn').addEventListener('click', handleConfirmDelete);

    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    const clearBtn = document.getElementById('clearFilterBtn');

    document.getElementById('filterForm').addEventListener('submit', (event) => {
        event.preventDefault();
        currentPage = 1;
        applyFilters();
    });

    categoryFilter.addEventListener('change', () => {
        currentPage = 1;
        updateClearButton();
        applyFilters();
    });

    searchInput.addEventListener('input', updateClearButton);

    clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        categoryFilter.value = '';
        updateClearButton();
        currentPage = 1;
        loadBooks();
    });
}

function updateClearButton() {
    const hasSearch = document.getElementById('searchInput').value.trim().length > 0;
    const hasCategory = document.getElementById('categoryFilter').value !== '';
    document.getElementById('clearFilterBtn').classList.toggle('d-none', !hasSearch && !hasCategory);
}

async function loadCategoriesDropdown() {
    try {
        const response = await fetch(CATEGORIES_API);
        if (!response.ok) {
            return;
        }
        categories = await response.json();

        const filterSelect = document.getElementById('categoryFilter');
        const formSelect = document.getElementById('bookCategoryId');

        const optionsHtml = categories
            .map((cat) => `<option value="${cat.id}">${escapeHtml(cat.name)}</option>`)
            .join('');

        filterSelect.innerHTML = `<option value="">All Categories</option>${optionsHtml}`;
        formSelect.innerHTML = `<option value="">Select category...</option>${optionsHtml}`;
    } catch (error) {
        console.error('Could not load categories:', error);
    }
}

async function applyFilters() {
    const keyword = document.getElementById('searchInput').value.trim();
    const categoryId = document.getElementById('categoryFilter').value;
    updateClearButton();
    await loadBooks(keyword, categoryId);
}

async function loadBooks(keyword = '', categoryId = '') {
    let url = BOOKS_API;
    if (categoryId) {
        url = `${BOOKS_API}/category/${categoryId}`;
    } else if (keyword) {
        url = `${BOOKS_API}/search?keyword=${encodeURIComponent(keyword)}`;
    }

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('Failed to load books.');
        }

        let books = await response.json();

        // If both category and keyword are set, filter by title/author on the category results
        if (categoryId && keyword) {
            const q = keyword.toLowerCase();
            books = books.filter((book) =>
                (book.title && book.title.toLowerCase().includes(q)) ||
                (book.author && book.author.toLowerCase().includes(q))
            );
        }

        allBooks = books;
        renderTable();
    } catch (error) {
        showPageAlert(error.message || 'Could not load books from the server.', 'danger');
    }
}

function renderTable() {
    const tbody = document.getElementById('bookTableBody');
    const total = allBooks.length;

    if (total === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center py-5 text-muted">
                    <i class="bi bi-book fs-3 d-block mb-2"></i>
                    No books found. Click <strong>Add Book</strong> to create one.
                </td>
            </tr>`;
        renderPagination(0);
        return;
    }

    const totalPages = Math.ceil(total / PAGE_SIZE);
    if (currentPage > totalPages) {
        currentPage = totalPages;
    }

    const startIndex = (currentPage - 1) * PAGE_SIZE;
    const pageItems = allBooks.slice(startIndex, startIndex + PAGE_SIZE);

    tbody.innerHTML = pageItems.map((book, index) => {
        const stockClass = book.availableCopies > 0 ? 'lib-stock-ok' : 'lib-stock-empty';
        return `
            <tr>
                <td class="text-muted">${startIndex + index + 1}</td>
                <td>${renderCoverHtml(book.coverImageUrl, book.title)}</td>
                <td>
                    <div class="fw-semibold">${escapeHtml(book.title)}</div>
                    <div class="small text-muted">ISBN: ${escapeHtml(book.isbn)}</div>
                </td>
                <td class="text-muted">${escapeHtml(book.author)}</td>
                <td>
                    <span class="lib-category-pill">${escapeHtml(book.categoryName || '—')}</span>
                </td>
                <td class="text-center fw-medium">${book.totalCopies ?? 0}</td>
                <td class="text-center">
                    <span class="lib-stock-badge ${stockClass}">${book.availableCopies ?? 0}</span>
                </td>
                <td class="text-end">                <td class="text-end text-nowrap">
                    <div class="d-inline-flex align-items-center gap-1">
                        <button type="button"
                                class="btn btn-outline-secondary btn-sm lib-action-btn"
                                title="View Details"
                                onclick="openViewModal(${book.id})">
                            <i class="bi bi-eye"></i>
                        </button>
                        <button type="button"
                                class="btn btn-outline-primary btn-sm lib-action-btn"
                                title="Edit"
                                onclick="openEditModal(${book.id})">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button type="button"
                                class="btn btn-outline-danger btn-sm lib-action-btn"
                                title="Delete"
                                onclick="openDeleteModal(${book.id}, '${escapeJs(book.title)}')">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>`;
    }).join('');

    renderPagination(total);
}

function renderCoverHtml(url, title) {
    if (url && url.trim()) {
        return `
            <img src="${escapeHtml(url)}" alt="${escapeHtml(title)}" class="lib-book-cover"
                 onerror="this.outerHTML='<span class=\\'lib-book-cover-placeholder\\'><i class=\\'bi bi-book\\'></i></span>'">`;
    }
    return `<span class="lib-book-cover-placeholder" aria-hidden="true"><i class="bi bi-book"></i></span>`;
}

function renderPagination(total) {
    const summaryEl = document.getElementById('paginationSummary');
    const listEl = document.getElementById('paginationList');

    if (total === 0) {
        summaryEl.textContent = 'Showing 0 books';
        listEl.innerHTML = '';
        return;
    }

    const totalPages = Math.ceil(total / PAGE_SIZE);
    const start = (currentPage - 1) * PAGE_SIZE + 1;
    const end = Math.min(currentPage * PAGE_SIZE, total);
    summaryEl.textContent = `Showing ${start} to ${end} of ${total} books`;

    let html = `
        <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
            <button class="page-link" type="button" onclick="goToPage(${currentPage - 1})" aria-label="Previous">
                <i class="bi bi-chevron-left"></i>
            </button>
        </li>`;

    for (let page = 1; page <= totalPages; page++) {
        html += `
            <li class="page-item ${page === currentPage ? 'active' : ''}">
                <button class="page-link" type="button" onclick="goToPage(${page})">${page}</button>
            </li>`;
    }

    html += `
        <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
            <button class="page-link" type="button" onclick="goToPage(${currentPage + 1})" aria-label="Next">
                <i class="bi bi-chevron-right"></i>
            </button>
        </li>`;

    listEl.innerHTML = html;
}

function goToPage(page) {
    const totalPages = Math.ceil(allBooks.length / PAGE_SIZE);
    if (page < 1 || page > totalPages) {
        return;
    }
    currentPage = page;
    renderTable();
}

function openViewModal(id) {
    const book = allBooks.find((item) => item.id === id);
    if (!book) {
        return;
    }

    document.getElementById('viewBookBody').innerHTML = `
        <div class="d-flex gap-3 mb-3">
            <div>${renderCoverHtml(book.coverImageUrl, book.title)}</div>
            <div>
                <h6 class="fw-bold mb-1">${escapeHtml(book.title)}</h6>
                <div class="small text-muted">by ${escapeHtml(book.author)}</div>
                <span class="lib-category-pill mt-2">${escapeHtml(book.categoryName || '—')}</span>
            </div>
        </div>
        <div class="row g-2 small">
            <div class="col-6"><strong>ISBN:</strong> ${escapeHtml(book.isbn)}</div>
            <div class="col-6"><strong>Year:</strong> ${book.publicationYear ?? '—'}</div>
            <div class="col-6"><strong>Publisher:</strong> ${book.publisher ? escapeHtml(book.publisher) : '—'}</div>
            <div class="col-6"><strong>Copies:</strong> ${book.availableCopies} / ${book.totalCopies} available</div>
            <div class="col-12 mt-2">
                <strong>Description:</strong>
                <p class="text-muted mb-0 mt-1">${book.description ? escapeHtml(book.description) : 'No description provided.'}</p>
            </div>
        </div>
    `;
    viewModalInstance.show();
}

function openAddModal() {
    resetModalForm();
    document.getElementById('bookModalLabel').textContent = 'Add New Book';
    bookModalInstance.show();
    setTimeout(() => document.getElementById('bookTitle').focus(), 200);
}

function openEditModal(id) {
    const book = allBooks.find((item) => item.id === id);
    if (!book) {
        return;
    }

    resetModalForm();
    document.getElementById('bookModalLabel').textContent = 'Edit Book';
    document.getElementById('bookId').value = book.id;
    document.getElementById('bookTitle').value = book.title || '';
    document.getElementById('bookIsbn').value = book.isbn || '';
    document.getElementById('bookAuthor').value = book.author || '';
    document.getElementById('bookCategoryId').value = book.categoryId || '';
    document.getElementById('bookTotalCopies').value = book.totalCopies ?? 0;
    document.getElementById('bookPublisher').value = book.publisher || '';
    document.getElementById('bookPublicationYear').value = book.publicationYear ?? '';
    document.getElementById('bookCoverImageUrl').value = book.coverImageUrl || '';
    document.getElementById('bookDescription').value = book.description || '';
    bookModalInstance.show();
}

async function handleFormSubmit(event) {
    event.preventDefault();
    clearModalValidation();

    const id = document.getElementById('bookId').value;
    const title = document.getElementById('bookTitle').value.trim();
    const isbn = document.getElementById('bookIsbn').value.trim();
    const author = document.getElementById('bookAuthor').value.trim();
    const categoryIdVal = document.getElementById('bookCategoryId').value;
    const totalCopiesVal = document.getElementById('bookTotalCopies').value;
    const publisher = document.getElementById('bookPublisher').value.trim();
    const yearVal = document.getElementById('bookPublicationYear').value.trim();
    const coverImageUrl = document.getElementById('bookCoverImageUrl').value.trim();
    const description = document.getElementById('bookDescription').value.trim();

    let hasError = false;
    if (!title) {
        document.getElementById('bookTitle').classList.add('is-invalid');
        hasError = true;
    }
    if (!isbn) {
        document.getElementById('bookIsbn').classList.add('is-invalid');
        hasError = true;
    }
    if (!author) {
        document.getElementById('bookAuthor').classList.add('is-invalid');
        hasError = true;
    }
    if (!categoryIdVal) {
        document.getElementById('bookCategoryId').classList.add('is-invalid');
        hasError = true;
    }
    if (totalCopiesVal === '' || Number(totalCopiesVal) < 0) {
        document.getElementById('bookTotalCopies').classList.add('is-invalid');
        hasError = true;
    }
    if (hasError) {
        return;
    }

    const payload = {
        title,
        isbn,
        author,
        categoryId: Number(categoryIdVal),
        totalCopies: Number(totalCopiesVal),
        publisher: publisher || null,
        publicationYear: yearVal ? Number(yearVal) : null,
        coverImageUrl: coverImageUrl || null,
        description: description || null
    };

    const isEdit = Boolean(id);
    const url = isEdit ? `${BOOKS_API}/${id}` : BOOKS_API;
    const method = isEdit ? 'PUT' : 'POST';

    const saveBtn = document.getElementById('saveBookBtn');
    saveBtn.disabled = true;

    try {
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            handleApiValidationError(errorData);
            return;
        }

        bookModalInstance.hide();
        showPageAlert(
            isEdit ? 'Book updated successfully.' : 'Book created successfully.',
            'success'
        );
        await applyFilters();
    } catch (error) {
        showModalError('Network error. Please make sure the server is running.');
    } finally {
        saveBtn.disabled = false;
    }
}

function openDeleteModal(id, title) {
    deleteTargetId = id;
    document.getElementById('deleteBookTitle').textContent = title;
    deleteModalInstance.show();
}

async function handleConfirmDelete() {
    if (!deleteTargetId) {
        return;
    }

    const confirmBtn = document.getElementById('confirmDeleteBookBtn');
    confirmBtn.disabled = true;

    try {
        const response = await fetch(`${BOOKS_API}/${deleteTargetId}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || 'Failed to delete book.');
        }

        deleteModalInstance.hide();
        showPageAlert('Book deleted successfully.', 'success');
        await applyFilters();
    } catch (error) {
        deleteModalInstance.hide();
        showPageAlert(error.message, 'danger');
    } finally {
        confirmBtn.disabled = false;
        deleteTargetId = null;
    }
}

function handleApiValidationError(errorData) {
    if (errorData.errors) {
        if (errorData.errors.title) {
            document.getElementById('bookTitle').classList.add('is-invalid');
            document.getElementById('titleErrorFeedback').textContent = errorData.errors.title;
        }
        if (errorData.errors.isbn) {
            document.getElementById('bookIsbn').classList.add('is-invalid');
            document.getElementById('isbnErrorFeedback').textContent = errorData.errors.isbn;
        }
        if (errorData.errors.author) {
            document.getElementById('bookAuthor').classList.add('is-invalid');
            document.getElementById('authorErrorFeedback').textContent = errorData.errors.author;
        }
        if (errorData.errors.categoryId) {
            document.getElementById('bookCategoryId').classList.add('is-invalid');
            document.getElementById('categoryErrorFeedback').textContent = errorData.errors.categoryId;
        }
        if (errorData.errors.totalCopies) {
            document.getElementById('bookTotalCopies').classList.add('is-invalid');
            document.getElementById('totalCopiesErrorFeedback').textContent = errorData.errors.totalCopies;
        }
        return;
    }

    showModalError(errorData.message || errorData.error || 'Could not save book (check ISBN or inputs).');
}

function resetModalForm() {
    document.getElementById('bookForm').reset();
    document.getElementById('bookId').value = '';
    clearModalValidation();
}

function clearModalValidation() {
    ['bookTitle', 'bookIsbn', 'bookAuthor', 'bookCategoryId', 'bookTotalCopies'].forEach((fieldId) => {
        document.getElementById(fieldId).classList.remove('is-invalid');
    });
    const modalAlert = document.getElementById('modalErrorAlert');
    modalAlert.classList.add('d-none');
    modalAlert.textContent = '';
}

function showModalError(message) {
    const modalAlert = document.getElementById('modalErrorAlert');
    modalAlert.textContent = message;
    modalAlert.classList.remove('d-none');
}

function showPageAlert(message, type = 'success') {
    const alertEl = document.getElementById('pageAlert');
    const msgEl = document.getElementById('pageAlertMessage');
    alertEl.className = `alert alert-${type} d-flex align-items-center justify-content-between mb-3`;
    msgEl.textContent = message;
}

function hidePageAlert() {
    document.getElementById('pageAlert').classList.add('d-none');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text ?? '';
    return div.innerHTML;
}

function escapeJs(text) {
    return String(text ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}