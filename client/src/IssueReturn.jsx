
import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  RotateCcw,
  Clock,
  CheckCircle,
  AlertCircle,
  X,
  Phone,
  BookOpen
} from "lucide-react";
import API from "./api";

function getToday() {
  return new Date().toISOString().split("T")[0];
}

function getDueDate() {
  const date = new Date();
  date.setDate(date.getDate() + 14);
  return date.toISOString().split("T")[0];
}

function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("en-IN");
}

function getDateValue(value) {
  if (!value) return "";

  return new Date(value).toISOString().split("T")[0];
}

function IssueReturn() {
  const [records, setRecords] = useState([]);
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [bookSearch, setBookSearch] = useState("");
  const [showBookResults, setShowBookResults] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [returningId, setReturningId] = useState(null);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    member: "",
    phone: "",
    book: "",
    issueDate: getToday(),
    dueDate: getDueDate()
  });

  const today = getToday();

  // Load all data from MongoDB
  const fetchData = async () => {
    try {
      setError("");

      const [transactionResponse, bookResponse, memberResponse] =
        await Promise.all([
          API.get("/transactions"),
          API.get("/books"),
          API.get("/members")
        ]);

      setRecords(
        Array.isArray(transactionResponse.data)
          ? transactionResponse.data
          : transactionResponse.data.transactions || []
      );

      setBooks(
        Array.isArray(bookResponse.data)
          ? bookResponse.data
          : bookResponse.data.books || []
      );

      setMembers(
        Array.isArray(memberResponse.data)
          ? memberResponse.data
          : memberResponse.data.members || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load transaction details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Calculate transaction status
  const getStatus = (record) => {
    if (record.status === "Returned") return "Returned";

    const dueDate = getDateValue(record.dueDate);

    if (dueDate && dueDate < today) return "Overdue";

    return "Issued";
  };

  // Form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Open issue form
  const openIssueForm = () => {
    setForm({
      member: "",
      phone: "",
      book: "",
      issueDate: getToday(),
      dueDate: getDueDate()
    });

    setBookSearch("");
    setShowBookResults(false);
    setError("");
    setShowForm(true);
  };

  // Search available books
  const matchingBooks = books.filter((book) => {
    const matchesName = book.title
      ?.toLowerCase()
      .includes(bookSearch.toLowerCase());

    return matchesName && Number(book.availableCopies) > 0;
  });

  // Select a book from search results
  const selectBook = (book) => {
    setForm((previous) => ({
      ...previous,
      book: book._id
    }));

    setBookSearch(book.title);
    setShowBookResults(false);
    setError("");
  };

  // Find existing member or create a new one
  const getOrCreateMember = async () => {
    const phone = form.phone.trim();
    const memberName = form.member.trim();

    const existingMember = members.find(
      (member) => String(member.phone).trim() === phone
    );

    if (existingMember) {
      return existingMember;
    }

    const membershipId = `BN-${Date.now()}`;

    const response = await API.post("/members", {
      name: memberName,
      phone,
      membershipId,
      email: "",
      address: ""
    });

    return response.data.member || response.data;
  };

  // Issue book
  const handleIssue = async (e) => {
    e.preventDefault();

    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (!form.book) {
      setError("Please search and select a book.");
      return;
    }

    if (form.dueDate < form.issueDate) {
      setError("Return date cannot be before the issue date.");
      return;
    }

    const selectedBook = books.find(
      (book) => book._id === form.book
    );

    if (!selectedBook || Number(selectedBook.availableCopies) <= 0) {
      setError("This book is currently unavailable.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const member = await getOrCreateMember();

      if (!member?._id) {
        throw new Error("Unable to identify the member.");
      }

      await API.post("/transactions/issue", {
        memberId: member._id,
        bookId: selectedBook._id,
        issueDate: form.issueDate,
        dueDate: form.dueDate
      });

      await fetchData();

      setShowForm(false);

      setForm({
        member: "",
        phone: "",
        book: "",
        issueDate: getToday(),
        dueDate: getDueDate()
      });

      setBookSearch("");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to issue the book."
      );
    } finally {
      setSaving(false);
    }
  };

  // Return book
  const handleReturn = async (id) => {
    if (!window.confirm("Are you sure you want to return this book?")) {
      return;
    }

    try {
      setReturningId(id);
      setError("");

      await API.put(`/transactions/return/${id}`);

      await fetchData();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to return the book."
      );
    } finally {
      setReturningId(null);
    }
  };

  // Search transaction history
  const filteredRecords = records.filter((record) => {
    const memberName = record.member?.name || "";
    const phone = record.member?.phone || "";
    const bookTitle = record.book?.title || "";

    return `${memberName} ${phone} ${bookTitle}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  // Summary
  const issuedCount = records.filter(
    (record) => getStatus(record) === "Issued"
  ).length;

  const overdueCount = records.filter(
    (record) => getStatus(record) === "Overdue"
  ).length;

  const returnedCount = records.filter(
    (record) => getStatus(record) === "Returned"
  ).length;

  return (
    <div className="issue-page">

      {/* PAGE HEADER */}

      <div className="page-heading">
        <div>
          <h2>Issue & Return</h2>
          <p>Manage book lending, return deadlines and overdue books.</p>
        </div>

        <button
          className="primary-button"
          onClick={openIssueForm}
        >
          <Plus size={18} />
          Issue a Book
        </button>
      </div>

      {/* ERROR MESSAGE */}

      {error && !showForm && (
        <div className="auth-error" style={{ marginBottom: "16px" }}>
          {error}
        </div>
      )}

      {/* SUMMARY */}

      <div className="issue-summary">

        <div className="issue-summary-card">
          <Clock size={22} />
          <div>
            <h3>{issuedCount}</h3>
            <p>Currently Issued</p>
          </div>
        </div>

        <div className="issue-summary-card">
          <AlertCircle size={22} />
          <div>
            <h3>{overdueCount}</h3>
            <p>Overdue Books</p>
          </div>
        </div>

        <div className="issue-summary-card">
          <CheckCircle size={22} />
          <div>
            <h3>{returnedCount}</h3>
            <p>Returned Books</p>
          </div>
        </div>

      </div>

      {/* TRANSACTION TABLE */}

      <div className="issue-table-panel">

        <div className="issue-table-heading">
          <div>
            <h3>Book Transactions</h3>
            <p>Track all issued and returned books.</p>
          </div>

          <div className="issue-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search name, mobile or book..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Member</th>
                <th>Mobile Number</th>
                <th>Book</th>
                <th>Issue Date</th>
                <th>Last Date to Return</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {!loading && filteredRecords.map((record) => {
                const status = getStatus(record);

                return (
                  <tr key={record._id}>
                    <td>{record.member?.name || "-"}</td>
                    <td>{record.member?.phone || "-"}</td>
                    <td>{record.book?.title || "-"}</td>
                    <td>{formatDate(record.issueDate)}</td>
                    <td>{formatDate(record.dueDate)}</td>

                    <td>
                      <span className={`status-badge ${status.toLowerCase()}`}>
                        {status}
                      </span>
                    </td>

                    <td>
                      {status !== "Returned" ? (
                        <button
                          className="return-button"
                          disabled={returningId === record._id}
                          onClick={() => handleReturn(record._id)}
                        >
                          <RotateCcw size={15} />
                          {returningId === record._id
                            ? "Returning..."
                            : "Return"}
                        </button>
                      ) : (
                        <span className="returned-label">
                          Completed
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}

              {loading && (
                <tr>
                  <td colSpan="7" className="empty-issue">
                    Loading transactions...
                  </td>
                </tr>
              )}

              {!loading && filteredRecords.length === 0 && (
                <tr>
                  <td colSpan="7" className="empty-issue">
                    No transactions found.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>
      </div>

      {/* ISSUE BOOK MODAL */}

      {showForm && (
        <div className="modal-overlay">

          <div className="book-modal">

            <div className="modal-heading">
              <div>
                <h3>Issue a Book</h3>
                <p>Enter member contact and book details.</p>
              </div>

              <button
                type="button"
                className="close-modal"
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

            <form onSubmit={handleIssue}>

              <label>Member Name</label>
              <input
                name="member"
                value={form.member}
                onChange={handleChange}
                placeholder="Enter member name"
                required
              />

              <label>Mobile Number</label>

              <div className="contact-input">
                <Phone size={17} />
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter 10-digit mobile number"
                  maxLength="10"
                  inputMode="numeric"
                  required
                />
              </div>

              {/* SEARCH BOOK */}

              <label>Search Book</label>

              <div className="issue-book-search">
                <Search size={17} />

                <input
                  type="text"
                  value={bookSearch}
                  placeholder="Type book name..."
                  autoComplete="off"
                  onFocus={() => setShowBookResults(true)}
                  onChange={(e) => {
                    setBookSearch(e.target.value);
                    setShowBookResults(true);

                    setForm((previous) => ({
                      ...previous,
                      book: ""
                    }));
                  }}
                  required
                />

                {bookSearch && (
                  <button
                    type="button"
                    onClick={() => {
                      setBookSearch("");
                      setForm((previous) => ({
                        ...previous,
                        book: ""
                      }));
                      setShowBookResults(true);
                    }}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {showBookResults && bookSearch.trim() && (
                <div className="issue-book-results">

                  {matchingBooks.length > 0 ? (
                    matchingBooks.map((book) => (
                      <button
                        type="button"
                        key={book._id}
                        className="issue-book-result"
                        onClick={() => selectBook(book)}
                      >
                        <BookOpen size={19} />

                        <div>
                          <strong>{book.title}</strong>
                          <small>
                            {book.author} · {book.availableCopies} available
                          </small>
                        </div>
                      </button>
                    ))
                  ) : (
                    <p className="issue-no-books">
                      No available books found.
                    </p>
                  )}

                </div>
              )}

              {form.book && (
                <p className="issue-selected-book">
                  <CheckCircle size={15} />
                  Book selected successfully
                </p>
              )}

              <div className="form-row">

                <div>
                  <label>Issue Date</label>
                  <input
                    type="date"
                    name="issueDate"
                    value={form.issueDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label>Last Date to Return</label>
                  <input
                    type="date"
                    name="dueDate"
                    value={form.dueDate}
                    min={form.issueDate}
                    onChange={handleChange}
                    required
                  />
                </div>

              </div>

              <p className="subtitle" style={{ marginTop: "8px" }}>
                Member details will be saved in your library if this
                mobile number is not already registered.
              </p>

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-button"
                  disabled={saving}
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
                  disabled={saving || !form.book}
                >
                  {saving ? "Saving..." : "Confirm Issue"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

export default IssueReturn;
