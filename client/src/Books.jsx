
import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  BookOpen,
  X
} from "lucide-react";
import API from "./api";

function Books() {
  const emptyForm = {
    title: "",
    author: "",
    category: "",
    isbn: "",
    totalCopies: 1
  };

  const [books, setBooks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load books from MongoDB
  const fetchBooks = async () => {
    try {
      setError("");
      const response = await API.get("/books");
      setBooks(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load books."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const openAddForm = () => {
    setForm(emptyForm);
    setEditId(null);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (book) => {
    setForm({
      title: book.title || "",
      author: book.author || "",
      category: book.category || "",
      isbn: book.isbn || "",
      totalCopies: book.totalCopies
    });

    setEditId(book._id);
    setError("");
    setShowForm(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Add or update a book
  const handleSubmit = async (e) => {
    e.preventDefault();

    const totalCopies = Number(form.totalCopies);

    if (!Number.isInteger(totalCopies) || totalCopies < 1) {
      setError("Total copies must be at least 1.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const bookData = {
        title: form.title.trim(),
        author: form.author.trim(),
        category: form.category.trim(),
        isbn: form.isbn.trim(),
        totalCopies
      };

      if (editId) {
        await API.put(`/books/${editId}`, bookData);
      } else {
        await API.post("/books", bookData);
      }

      await fetchBooks();

      setShowForm(false);
      setForm(emptyForm);
      setEditId(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save the book. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete a book
  const deleteBook = async (id) => {
    if (!window.confirm("Are you sure you want to delete this book?")) {
      return;
    }

    try {
      setError("");
      await API.delete(`/books/${id}`);
      await fetchBooks();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete this book."
      );
    }
  };

  // Calculate unavailable copies
  const getUnavailableCopies = (book) => {
    return Math.max(
      0,
      Number(book.totalCopies || 0) -
      Number(book.availableCopies || 0)
    );
  };

  // Search and filter
  const filteredBooks = books.filter((book) => {
    const matchesSearch =
      book.title?.toLowerCase().includes(search.toLowerCase()) ||
      book.author?.toLowerCase().includes(search.toLowerCase()) ||
      book.isbn?.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" ||
      (filter === "Available" && Number(book.availableCopies) > 0) ||
      (filter === "Unavailable" && Number(book.availableCopies) === 0);

    return matchesSearch && matchesFilter;
  });

  // Summary calculations
  const totalCopies = books.reduce(
    (sum, book) => sum + Number(book.totalCopies || 0),
    0
  );

  const availableCopies = books.reduce(
    (sum, book) => sum + Number(book.availableCopies || 0),
    0
  );

  const unavailableCopies = books.reduce(
    (sum, book) => sum + getUnavailableCopies(book),
    0
  );

  return (
    <div className="books-page">

      {/* PAGE HEADER */}

      <div className="books-toolbar">
        <div>
          <h2>Book Collection</h2>
          <p>Manage and organize your library books.</p>
        </div>

        <button className="primary-button" onClick={openAddForm}>
          <Plus size={18} />
          Add New Book
        </button>
      </div>

      {/* ERROR MESSAGE */}

      {error && !showForm && (
        <div className="auth-error" style={{ marginBottom: "16px" }}>
          {error}
        </div>
      )}

      {/* SUMMARY */}

      <div className="books-summary">

        <div className="panel">
          <span>Total Titles</span>
          <h2>{books.length}</h2>
        </div>

        <div className="panel">
          <span>Total Copies</span>
          <h2>{totalCopies}</h2>
        </div>

        <div className="panel">
          <span>Available Copies</span>
          <h2>{availableCopies}</h2>
        </div>

        <div className="panel">
          <span>Unavailable Copies</span>
          <h2>{unavailableCopies}</h2>
        </div>

      </div>

      {/* BOOK TABLE */}

      <div className="panel books-table-panel">

        <div className="books-controls">

          <div className="search-box books-search">
            <Search size={17} />

            <input
              placeholder="Search title, author or ISBN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All Books</option>
            <option value="Available">Available</option>
            <option value="Unavailable">Unavailable</option>
          </select>

        </div>

        <div className="table-wrap">

          <table>
            <thead>
              <tr>
                <th>BOOK DETAILS</th>
                <th>ISBN</th>
                <th>CATEGORY</th>
                <th>COPIES</th>
                <th>AVAILABLE</th>
                <th>UNAVAILABLE</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {!loading && filteredBooks.map((book) => (
                <tr key={book._id}>

                  <td>
                    <div className="book-title">

                      <div className="book-cover">
                        <BookOpen size={18} />
                      </div>

                      <div>
                        <strong>{book.title}</strong>
                        <small>{book.author}</small>
                      </div>

                    </div>
                  </td>

                  <td>{book.isbn || "-"}</td>
                  <td>{book.category || "-"}</td>
                  <td>{book.totalCopies}</td>

                  {/* AVAILABLE COPIES */}

                  <td>
                    <span
                      className={`status ${
                        Number(book.availableCopies) > 0
                          ? "available"
                          : "issued"
                      }`}
                    >
                      {book.availableCopies}
                    </span>
                  </td>

                  {/* UNAVAILABLE COPIES */}

                  <td>
                    <span
                      className={`status ${
                        getUnavailableCopies(book) > 0
                          ? "issued"
                          : "available"
                      }`}
                    >
                      {getUnavailableCopies(book)}
                    </span>
                  </td>

                  {/* ACTIONS */}

                  <td>
                    <div className="book-actions">

                      <button
                        title="Edit book"
                        onClick={() => openEditForm(book)}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        title="Delete book"
                        onClick={() => deleteBook(book._id)}
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

            </tbody>
          </table>

          {loading && (
            <p className="empty-books">Loading books...</p>
          )}

          {!loading && filteredBooks.length === 0 && (
            <div className="empty-books">
              <BookOpen size={32} />
              <p>
                {books.length === 0
                  ? "Your library is empty. Add your first book!"
                  : "No books match your search."}
              </p>
            </div>
          )}

        </div>

      </div>

      {/* ADD / EDIT MODAL */}

      {showForm && (
        <div className="modal-overlay">

          <div className="book-modal">

            <div className="modal-heading">

              <div>
                <h2>{editId ? "Edit Book" : "Add New Book"}</h2>
                <p>Enter the book information below.</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setError("");
                }}
              >
                <X size={20} />
              </button>

            </div>

            {error && (
              <div className="auth-error" style={{ marginBottom: "15px" }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              <label>Book Title</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter book title"
                required
              />

              <label>Author</label>
              <input
                name="author"
                value={form.author}
                onChange={handleChange}
                placeholder="Enter author name"
                required
              />

              <label>Category</label>
              <input
                name="category"
                value={form.category}
                onChange={handleChange}
                placeholder="Enter category"
                required
              />

              <label>ISBN</label>
              <input
                name="isbn"
                value={form.isbn}
                onChange={handleChange}
                placeholder="Enter ISBN"
                required
              />

              <label>Total Copies</label>
              <input
                type="number"
                name="totalCopies"
                min="1"
                step="1"
                value={form.totalCopies}
                onChange={handleChange}
                required
              />

              <p className="subtitle" style={{ marginTop: "8px" }}>
                Available copies are updated automatically when books
                are issued and returned.
              </p>

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => {
                    setShowForm(false);
                    setError("");
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editId
                      ? "Save Changes"
                      : "Add Book"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

export default Books;
