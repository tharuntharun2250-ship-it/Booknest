
import { useEffect, useState } from "react";
import API from "./api";

import {
  BookOpen,
  Users,
  BookMarked,
  Clock,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  RefreshCw,
  TrendingUp,
  CalendarDays
} from "lucide-react";

function Dashboard({ user, onNavigate }) {
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [booksRes, membersRes, transactionsRes] =
        await Promise.all([
          API.get("/books"),
          API.get("/members"),
          API.get("/transactions")
        ]);

      const getArray = (data, key) => {
        if (Array.isArray(data)) return data;
        return data?.[key] || [];
      };

      setBooks(getArray(booksRes.data, "books"));
      setMembers(getArray(membersRes.data, "members"));
      setTransactions(
        getArray(transactionsRes.data, "transactions")
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const issuedTransactions = transactions.filter(
    (item) => item.status === "Issued"
  );

  const returnedTransactions = transactions.filter(
    (item) => item.status === "Returned"
  );

  const overdueTransactions = issuedTransactions.filter((item) => {
    if (!item.dueDate) return false;

    const due = new Date(item.dueDate);
    due.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return due < today;
  });

  const totalCopies = books.reduce(
    (sum, book) => sum + Number(book.totalCopies || 0),
    0
  );

  const availableCopies = books.reduce(
    (sum, book) => sum + Number(book.availableCopies || 0),
    0
  );

  const issuedCopies = totalCopies - availableCopies;

  const recentTransactions = [...transactions]
    .sort(
      (a, b) =>
        new Date(b.createdAt || b.issueDate || 0) -
        new Date(a.createdAt || a.issueDate || 0)
    )
    .slice(0, 5);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const stats = [
    {
      label: "Book Titles",
      value: books.length,
      detail: `${totalCopies} total copies`,
      icon: BookOpen,
      color: "blue"
    },
    {
      label: "Available Copies",
      value: availableCopies,
      detail: "Ready to issue",
      icon: BookMarked,
      color: "green"
    },
    {
      label: "Registered Members",
      value: members.length,
      detail: "Total members",
      icon: Users,
      color: "purple"
    },
    {
      label: "Currently Issued",
      value: issuedTransactions.length,
      detail: `${issuedCopies} copies unavailable`,
      icon: TrendingUp,
      color: "orange"
    },
    {
      label: "Overdue Books",
      value: overdueTransactions.length,
      detail: "Past their due date",
      icon: AlertCircle,
      color: "red"
    },
    {
      label: "Books Returned",
      value: returnedTransactions.length,
      detail: "Completed returns",
      icon: CheckCircle,
      color: "teal"
    }
  ];

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-loading">
          Loading your library dashboard...
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">

      {/* HEADER */}

      <div className="welcome-row">
        <div>
          <p className="date-label">BOOKNEST WORKSPACE</p>

          <h1>
            Welcome, {user?.name || "Manager"} <span>✦</span>
          </h1>

          <p className="subtitle">
            Here's what's happening in your library today.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => onNavigate("Books")}
        >
          <BookOpen size={18} />
          Manage Books
        </button>
      </div>

      {error && (
        <div className="dashboard-error">
          {error}
          <button onClick={loadDashboard}>Try again</button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="dashboard-section-heading">
        <div>
          <h3>Library Overview</h3>
          <p>Your live library statistics</p>
        </div>

        <button
          className="dashboard-refresh"
          onClick={loadDashboard}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      <div className="dashboard-stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="dashboard-stat-card" key={stat.label}>
              <div className={`dashboard-stat-icon ${stat.color}`}>
                <Icon size={22} />
              </div>

              <div className="dashboard-stat-info">
                <span>{stat.label}</span>
                <h2>{stat.value}</h2>
                <small>{stat.detail}</small>
              </div>
            </div>
          );
        })}
      </div>

      {/* QUICK ACTIONS */}

      <div className="dashboard-section-heading">
        <div>
          <h3>Quick Actions</h3>
          <p>Manage your library easily</p>
        </div>
      </div>

      <div className="dashboard-quick-grid">

        <button
          className="dashboard-quick-card"
          onClick={() => onNavigate("Books")}
        >
          <div className="quick-icon blue">
            <BookOpen size={22} />
          </div>

          <div>
            <strong>Manage Books</strong>
            <span>Add, edit and manage books</span>
          </div>

          <ArrowRight size={18} />
        </button>

        <button
          className="dashboard-quick-card"
          onClick={() => onNavigate("Members")}
        >
          <div className="quick-icon purple">
            <Users size={22} />
          </div>

          <div>
            <strong>Manage Members</strong>
            <span>View and register members</span>
          </div>

          <ArrowRight size={18} />
        </button>

        <button
          className="dashboard-quick-card"
          onClick={() => onNavigate("Issue & Return")}
        >
          <div className="quick-icon orange">
            <CalendarDays size={22} />
          </div>

          <div>
            <strong>Issue & Return</strong>
            <span>Manage book lending</span>
          </div>

          <ArrowRight size={18} />
        </button>

      </div>

      {/* RECENT ACTIVITY */}

      <div className="dashboard-section-heading">
        <div>
          <h3>Recent Lending Activity</h3>
          <p>Your latest book transactions</p>
        </div>

        <button
          className="dashboard-view-all"
          onClick={() => onNavigate("Reports")}
        >
          View Reports <ArrowRight size={15} />
        </button>
      </div>

      <div className="dashboard-activity-card">

        {recentTransactions.length === 0 ? (
          <div className="dashboard-empty">
            <Clock size={35} />
            <h3>No activity yet</h3>
            <p>
              Your book issue and return records will appear here.
            </p>
          </div>
        ) : (
          <div className="dashboard-activity-table-wrap">
            <table className="dashboard-activity-table">
              <thead>
                <tr>
                  <th>BOOK</th>
                  <th>MEMBER</th>
                  <th>ISSUE DATE</th>
                  <th>DUE DATE</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {recentTransactions.map((item) => {
                  const isOverdue =
                    item.status === "Issued" &&
                    item.dueDate &&
                    new Date(item.dueDate).setHours(0, 0, 0, 0) <
                    new Date().setHours(0, 0, 0, 0);

                  return (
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
                          className={`dashboard-status ${
                            isOverdue
                              ? "overdue"
                              : item.status === "Returned"
                              ? "returned"
                              : "issued"
                          }`}
                        >
                          {isOverdue ? "Overdue" : item.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* FOOTER */}

      <div className="dashboard-footer">
        <BookOpen size={17} />
        <span>
          BookNest Library Management System
        </span>
        <span className="dashboard-footer-dot">•</span>
        <span>Live database statistics</span>
      </div>

    </div>
  );
}

export default Dashboard;
