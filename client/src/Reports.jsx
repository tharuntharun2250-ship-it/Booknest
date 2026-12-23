
import { useEffect, useState } from "react";
import API from "./api";

import {
  BookOpen,
  Users,
  BookMarked,
  Clock,
  AlertCircle,
  CheckCircle,
  IndianRupee,
  RefreshCw,
  TrendingUp,
  CalendarDays
} from "lucide-react";

function Reports() {
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReports = async () => {
    try {
      setLoading(true);
      setError("");

      const [booksRes, membersRes, transactionsRes] =
        await Promise.all([
          API.get("/books"),
          API.get("/members"),
          API.get("/transactions")
        ]);

      const getArray = (data) =>
        Array.isArray(data)
          ? data
          : data.books || data.members || data.transactions || [];

      setBooks(getArray(booksRes.data));
      setMembers(getArray(membersRes.data));
      setTransactions(getArray(transactionsRes.data));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load reports. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const issuedTransactions = transactions.filter(
    (item) => item.status === "Issued"
  );

  const returnedTransactions = transactions.filter(
    (item) => item.status === "Returned"
  );

  const overdueTransactions = issuedTransactions.filter(
    (item) => {
      if (!item.dueDate) return false;

      return new Date(item.dueDate).getTime() <
        new Date().setHours(0, 0, 0, 0);
    }
  );

  const totalTitles = books.length;

  const totalCopies = books.reduce(
    (sum, book) => sum + Number(book.totalCopies || 0),
    0
  );

  const availableCopies = books.reduce(
    (sum, book) => sum + Number(book.availableCopies || 0),
    0
  );

  const issuedCopies = totalCopies - availableCopies;

  const collectedFines = returnedTransactions.reduce(
    (sum, item) => sum + Number(item.fine || 0),
    0
  );

  const outstandingFines = overdueTransactions.reduce(
    (sum, item) => {
      const dueDate = new Date(item.dueDate);
      const today = new Date();

      dueDate.setHours(0, 0, 0, 0);
      today.setHours(0, 0, 0, 0);

      const overdueDays = Math.max(
        0,
        Math.floor((today - dueDate) / 86400000)
      );

      return sum + overdueDays * 5;
    },
    0
  );

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const recentTransactions = [...transactions]
    .sort(
      (a, b) =>
        new Date(b.createdAt || b.issueDate || 0) -
        new Date(a.createdAt || a.issueDate || 0)
    )
    .slice(0, 6);

  const StatCard = ({ icon: Icon, label, value, color, detail }) => (
    <div className="report-stat-card">
      <div className={`report-stat-icon ${color}`}>
        <Icon size={23} />
      </div>

      <div className="report-stat-info">
        <span>{label}</span>
        <h3>{value}</h3>
        {detail && <small>{detail}</small>}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="reports-page">
        <div className="reports-loading">
          Loading your library reports...
        </div>
      </div>
    );
  }

  return (
    <div className="reports-page">

      {/* HEADER */}

      <div className="reports-header">
        <div>
          <p className="date-label">BOOKNEST ANALYTICS</p>
          <h2>Library Reports</h2>
          <p>Track your library performance and lending activity.</p>
        </div>

        <button
          className="report-refresh-btn"
          onClick={loadReports}
        >
          <RefreshCw size={17} />
          Refresh Reports
        </button>
      </div>

      {error && (
        <div className="members-error">
          {error}
        </div>
      )}

      {/* BOOK STATISTICS */}

      <div className="report-section-heading">
        <h3>Library Overview</h3>
        <span>Live database statistics</span>
      </div>

      <div className="reports-grid">

        <StatCard
          icon={BookOpen}
          label="Total Book Titles"
          value={totalTitles}
          color="blue"
          detail={`${totalCopies} total copies`}
        />

        <StatCard
          icon={BookMarked}
          label="Available Copies"
          value={availableCopies}
          color="green"
          detail="Ready to issue"
        />

        <StatCard
          icon={Users}
          label="Registered Members"
          value={members.length}
          color="purple"
          detail="Total members"
        />

        <StatCard
          icon={TrendingUp}
          label="Issued Copies"
          value={issuedCopies}
          color="orange"
          detail="Currently unavailable"
        />

      </div>

      {/* TRANSACTION STATISTICS */}

      <div className="report-section-heading">
        <h3>Lending Activity</h3>
        <span>Issue and return summary</span>
      </div>

      <div className="reports-grid">

        <StatCard
          icon={Clock}
          label="Currently Issued"
          value={issuedTransactions.length}
          color="blue"
          detail="Awaiting return"
        />

        <StatCard
          icon={CheckCircle}
          label="Books Returned"
          value={returnedTransactions.length}
          color="green"
          detail="Completed transactions"
        />

        <StatCard
          icon={AlertCircle}
          label="Overdue Books"
          value={overdueTransactions.length}
          color="red"
          detail="Past due date"
        />

        <StatCard
          icon={CalendarDays}
          label="Total Transactions"
          value={transactions.length}
          color="purple"
          detail="All lending records"
        />

      </div>

      {/* FINE SUMMARY */}

      <div className="report-section-heading">
        <h3>Fine Summary</h3>
        <span>Calculated at ₹5 per overdue day</span>
      </div>

      <div className="fine-summary-grid">

        <div className="fine-card collected">
          <div className="fine-card-icon">
            <IndianRupee size={22} />
          </div>

          <div>
            <span>Collected Fines</span>
            <h2>₹{collectedFines.toLocaleString("en-IN")}</h2>
            <p>Fines recorded on returned books</p>
          </div>
        </div>

        <div className="fine-card outstanding">
          <div className="fine-card-icon">
            <AlertCircle size={22} />
          </div>

          <div>
            <span>Outstanding Fines</span>
            <h2>₹{outstandingFines.toLocaleString("en-IN")}</h2>
            <p>Estimated fines on overdue books</p>
          </div>
        </div>

      </div>

      {/* RECENT TRANSACTIONS */}

      <div className="report-section-heading">
        <h3>Recent Lending Activity</h3>
        <span>Latest 6 transactions</span>
      </div>

      <div className="report-table-card">

        {recentTransactions.length === 0 ? (

          <div className="report-empty">
            <BookOpen size={38} />
            <h3>No lending activity yet</h3>
            <p>Issued and returned books will appear here.</p>
          </div>

        ) : (

          <div className="report-table-wrap">
            <table className="report-table">
              <thead>
                <tr>
                  <th>BOOK</th>
                  <th>MEMBER</th>
                  <th>ISSUE DATE</th>
                  <th>DUE DATE</th>
                  <th>STATUS</th>
                  <th>FINE</th>
                </tr>
              </thead>

              <tbody>
                {recentTransactions.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <strong>
                        {item.book?.title || "Book unavailable"}
                      </strong>
                    </td>

                    <td>
                      {item.member?.name || "Member unavailable"}
                    </td>

                    <td>{formatDate(item.issueDate)}</td>

                    <td>{formatDate(item.dueDate)}</td>

                    <td>
                      <span
                        className={`report-status ${
                          item.status === "Returned"
                            ? "returned"
                            : overdueTransactions.some(
                                (transaction) =>
                                  transaction._id === item._id
                              )
                            ? "overdue"
                            : "issued"
                        }`}
                      >
                        {overdueTransactions.some(
                          (transaction) =>
                            transaction._id === item._id
                        )
                          ? "Overdue"
                          : item.status}
                      </span>
                    </td>

                    <td>
                      ₹{Number(item.fine || 0).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        )}

      </div>

    </div>
  );
}

export default Reports;
