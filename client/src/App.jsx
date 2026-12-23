
import { useState, useEffect, useCallback } from "react";

import Books from "./Books";
import Members from "./Members";
import IssueReturn from "./IssueReturn";
import Reports from "./Reports";
import Auth from "./Auth";
import API from "./api";

import {
  LayoutDashboard,
  BookOpen,
  Users,
  ArrowLeftRight,
  ClipboardList,
  Settings,
  Bell,
  Plus,
  ChevronRight,
  Menu,
  X,
  LogOut,
  Clock,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  CalendarDays,
  UserCircle,
  ShieldCheck,
  Mail
} from "lucide-react";

import "./App.css";

/* =====================================
   HELPER FUNCTION
===================================== */

function getArray(data, key) {
  if (Array.isArray(data)) return data;
  return data?.[key] || [];
}

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

/* =====================================
   DASHBOARD COMPONENT
===================================== */

function Dashboard({ user, selectPage }) {
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [booksRes, membersRes, transactionsRes] =
        await Promise.all([
          API.get("/books"),
          API.get("/members"),
          API.get("/transactions")
        ]);

      setBooks(getArray(booksRes.data, "books"));
      setMembers(getArray(membersRes.data, "members"));
      setTransactions(getArray(transactionsRes.data, "transactions"));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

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

  const stats = [
    {
      label: "Total Book Titles",
      value: books.length,
      detail: `${totalCopies} total copies`,
      icon: BookOpen,
      color: "blue"
    },
    {
      label: "Available Copies",
      value: availableCopies,
      detail: "Ready to issue",
      icon: CheckCircle,
      color: "green"
    },
    {
      label: "Registered Members",
      value: members.length,
      detail: "Library members",
      icon: Users,
      color: "purple"
    },
    {
      label: "Currently Issued",
      value: issuedCopies,
      detail: "Books with members",
      icon: ArrowLeftRight,
      color: "orange"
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

      {/* WELCOME HEADER */}

      <div className="welcome-row">
        <div>
          <p className="date-label">BOOKNEST WORKSPACE</p>

          <h1>
            Welcome, {user.name} <span>✦</span>
          </h1>

          <p className="subtitle">
            Here's what's happening in your library today.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => selectPage("Books")}
        >
          <Plus size={18} />
          Add New Book
        </button>
      </div>

      {error && (
        <div className="dashboard-error">
          <AlertCircle size={18} />
          {error}
          <button onClick={loadDashboard}>Try again</button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="dashboard-section-heading">
        <h3>Library Overview</h3>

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
                <Icon size={23} />
              </div>

              <div>
                <span>{stat.label}</span>
                <h2>{stat.value}</h2>
                <small>{stat.detail}</small>
              </div>
            </div>
          );
        })}
      </div>

      {/* LENDING SUMMARY */}

      <div className="dashboard-section-heading">
        <h3>Lending Summary</h3>
        <span>Current library activity</span>
      </div>

      <div className="dashboard-summary-grid">

        <div className="dashboard-summary-card">
          <div className="summary-card-top">
            <div className="summary-icon blue">
              <Clock size={21} />
            </div>
            <span>Currently Issued</span>
          </div>

          <h2>{issuedTransactions.length}</h2>
          <p>Awaiting return</p>
        </div>

        <div className="dashboard-summary-card">
          <div className="summary-card-top">
            <div className="summary-icon green">
              <CheckCircle size={21} />
            </div>
            <span>Books Returned</span>
          </div>

          <h2>{returnedTransactions.length}</h2>
          <p>Completed transactions</p>
        </div>

        <div className="dashboard-summary-card">
          <div className="summary-card-top">
            <div className="summary-icon red">
              <AlertCircle size={21} />
            </div>
            <span>Overdue Books</span>
          </div>

          <h2>{overdueTransactions.length}</h2>
          <p>Past their due date</p>
        </div>

        <div className="dashboard-summary-card">
          <div className="summary-card-top">
            <div className="summary-icon purple">
              <CalendarDays size={21} />
            </div>
            <span>Total Transactions</span>
          </div>

          <h2>{transactions.length}</h2>
          <p>All lending records</p>
        </div>

      </div>

      {/* QUICK ACTIONS */}

      <div className="dashboard-section-heading">
        <h3>Quick Actions</h3>
        <span>Manage your library</span>
      </div>

      <div className="dashboard-quick-actions">

        <button onClick={() => selectPage("Books")}>
          <BookOpen size={21} />
          <span>
            <strong>Manage Books</strong>
            <small>Add or update books</small>
          </span>
          <ChevronRight size={18} />
        </button>

        <button onClick={() => selectPage("Members")}>
          <Users size={21} />
          <span>
            <strong>Manage Members</strong>
            <small>View library members</small>
          </span>
          <ChevronRight size={18} />
        </button>

        <button onClick={() => selectPage("Issue & Return")}>
          <ArrowLeftRight size={21} />
          <span>
            <strong>Issue & Return</strong>
            <small>Manage book lending</small>
          </span>
          <ChevronRight size={18} />
        </button>

        <button onClick={() => selectPage("Reports")}>
          <ClipboardList size={21} />
          <span>
            <strong>View Reports</strong>
            <small>Check library performance</small>
          </span>
          <ChevronRight size={18} />
        </button>

      </div>

      {/* RECENT ACTIVITY */}

      <div className="dashboard-section-heading">
        <h3>Recent Lending Activity</h3>

        <button
          className="dashboard-view-all"
          onClick={() => selectPage("Issue & Return")}
        >
          View all <ChevronRight size={16} />
        </button>
      </div>

      <div className="dashboard-activity-card">

        {recentTransactions.length === 0 ? (
          <div className="dashboard-empty">
            <BookOpen size={36} />
            <h3>No lending activity yet</h3>
            <p>Issued and returned books will appear here.</p>

            <button
              className="primary-button"
              onClick={() => selectPage("Issue & Return")}
            >
              Issue a Book
            </button>
          </div>
        ) : (
          <div className="dashboard-activity-list">
            {recentTransactions.map((item) => (
              <div className="dashboard-activity-item" key={item._id}>
                <div className="activity-book-icon">
                  <BookOpen size={19} />
                </div>

                <div className="activity-details">
                  <strong>
                    {item.book?.title || "Book unavailable"}
                  </strong>

                  <small>
                    {item.member?.name || "Member unavailable"}
                    {" · "}
                    {formatDate(item.issueDate)}
                  </small>
                </div>

                <span
                  className={`dashboard-activity-status ${
                    item.status === "Returned"
                      ? "returned"
                      : overdueTransactions.some(
                          (transaction) => transaction._id === item._id
                        )
                      ? "overdue"
                      : "issued"
                  }`}
                >
                  {overdueTransactions.some(
                    (transaction) => transaction._id === item._id
                  )
                    ? "Overdue"
                    : item.status}
                </span>
              </div>
            ))}
          </div>
        )}

      </div>

    </div>
  );
}

/* =====================================
   SETTINGS COMPONENT
===================================== */

function SettingsPage({ user, onLogout }) {
  return (
    <div className="settings-page">

      <div className="settings-header">
        <div>
          <p className="date-label">PREFERENCES</p>
          <h1>Settings</h1>
          <p className="subtitle">
            Manage your BookNest account and preferences.
          </p>
        </div>
      </div>

      {/* ACCOUNT PROFILE */}

      <div className="settings-card">

        <div className="settings-card-heading">
          <div className="settings-heading-icon">
            <UserCircle size={22} />
          </div>

          <div>
            <h3>Manager Profile</h3>
            <p>Your registered account information.</p>
          </div>
        </div>

        <div className="settings-profile">

          <div className="settings-large-avatar">
            {user.name?.charAt(0).toUpperCase() || "M"}
          </div>

          <div>
            <h2>{user.name}</h2>
            <span>Library Manager</span>
          </div>

        </div>

        <div className="settings-details-grid">

          <div className="settings-detail">
            <label>Full Name</label>
            <div>{user.name || "Not available"}</div>
          </div>

          <div className="settings-detail">
            <label>Email Address</label>
            <div>
              <Mail size={15} />
              {user.email || "Not available"}
            </div>
          </div>

          <div className="settings-detail">
            <label>Account Role</label>
            <div>Manager</div>
          </div>

          <div className="settings-detail">
            <label>Account Status</label>
            <div className="settings-account-status">
              <ShieldCheck size={16} />
              Active session
            </div>
          </div>

        </div>

      </div>

      {/* SECURITY */}

      <div className="settings-card">

        <div className="settings-card-heading">
          <div className="settings-heading-icon">
            <ShieldCheck size={22} />
          </div>

          <div>
            <h3>Account Security</h3>
            <p>Information about your current account session.</p>
          </div>
        </div>

        <div className="settings-security-row">
          <div>
            <strong>Manager login</strong>
            <p>Your account is protected by authentication.</p>
          </div>

          <span className="settings-security-badge">
            Active
          </span>
        </div>

        <div className="settings-security-row">
          <div>
            <strong>Session persistence</strong>
            <p>Your login is restored when you refresh the application.</p>
          </div>

          <span className="settings-security-badge">
            Enabled
          </span>
        </div>

      </div>

      {/* LOGOUT */}

      <div className="settings-card settings-logout-card">

        <div>
          <h3>Sign out</h3>
          <p>Log out of your BookNest manager account.</p>
        </div>

        <button
          className="settings-logout-button"
          onClick={onLogout}
        >
          <LogOut size={17} />
          Logout
        </button>

      </div>

      <p className="settings-note">
        Profile information is retrieved from your manager account.
        Library configuration and password management can be added
        with permanent database-backed settings in the next step.
      </p>

    </div>
  );
}

/* =====================================
   MAIN APP
===================================== */

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  // Restore manager session after page refresh
  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem("booknest_token");

      if (!token) {
        setCheckingSession(false);
        return;
      }

      try {
        const response = await API.get("/auth/me");
        setUser(response.data.user);
      } catch (error) {
        localStorage.removeItem("booknest_token");
        setUser(null);
      } finally {
        setCheckingSession(false);
      }
    };

    verifySession();
  }, []);

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    setActivePage("Dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("booknest_token");
    setUser(null);
    setActivePage("Dashboard");
    setMobileOpen(false);
  };

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Books", icon: BookOpen },
    { name: "Members", icon: Users },
    { name: "Issue & Return", icon: ArrowLeftRight },
    { name: "Reports", icon: ClipboardList },
    { name: "Settings", icon: Settings }
  ];

  const selectPage = (page) => {
    setActivePage(page);
    setMobileOpen(false);
  };

  if (checkingSession) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h1>BookNest</h1>
          <p className="auth-subtitle">Checking your session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="app-container">

      {/* SIDEBAR */}

<aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>

  <div className="brand">
    <div className="brand-icon">
      <BookOpen size={23} />
    </div>

    <span>BookNest</span>
  </div>

  <div className="menu-label">WORKSPACE</div>

  <nav>
    {navigation.slice(0, 5).map((item) => {
      const Icon = item.icon;

      return (
        <button
          key={item.name}
          className={`nav-item ${
            activePage === item.name ? "active" : ""
          }`}
          onClick={() => selectPage(item.name)}
        >
          <Icon size={19} />
          {item.name}
        </button>
      );
    })}
  </nav>

  <div className="menu-label settings-label">
    PREFERENCES
  </div>

  <nav>
    <button
      className={`nav-item ${
        activePage === "Settings" ? "active" : ""
      }`}
      onClick={() => selectPage("Settings")}
    >
      <Settings size={19} />
      Settings
    </button>
  </nav>

  <div className="sidebar-bottom">

  

    <div className="profile">
      <div className="avatar">
        {user.name?.charAt(0).toUpperCase()}
      </div>

      <div>
        <strong>{user.name}</strong>
        <small>Manager</small>
      </div>

      <button
        className="icon-button"
        title="Logout"
        onClick={handleLogout}
      >
        <LogOut size={18} />
      </button>
    </div>

  </div>
</aside>
      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* TOPBAR */}

        <header className="topbar">

          <button
            className="mobile-menu"
            onClick={() => setMobileOpen(true)}
          >
            <Menu />
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span> {activePage}
          </div>

          <div className="top-actions">

            <button
              className="icon-button"
              title="Notifications"
              onClick={() => selectPage("Reports")}
            >
              <Bell size={19} />
            </button>

            <div className="top-avatar">
              {user.name?.charAt(0).toUpperCase()}
            </div>

          </div>
        </header>

        {/* PAGE CONTENT */}

        <section className="dashboard-content">

          {activePage === "Dashboard" ? (

            <Dashboard
              user={user}
              selectPage={selectPage}
            />

          ) : activePage === "Books" ? (

            <Books />

          ) : activePage === "Members" ? (

            <Members />

          ) : activePage === "Issue & Return" ? (

            <IssueReturn />

          ) : activePage === "Reports" ? (

            <Reports />

          ) : activePage === "Settings" ? (

            <SettingsPage
              user={user}
              onLogout={handleLogout}
            />

          ) : null}

        </section>

      </main>

    </div>
  );
}

export default App;
