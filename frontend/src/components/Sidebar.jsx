import React from "react";
import { useNavigate } from "react-router-dom";
import "./Sidebar.css";

function Sidebar({ merchant, onLogout, currentPage }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2 data-testid="sidebar-title">Gateway</h2>
      </div>

      <nav className="sidebar-nav">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate("/");
          }}
          className={`nav-link ${currentPage === "home" ? "active" : ""}`}
          data-testid="nav-home"
        >
          <span className="nav-icon">📊</span>
          Dashboard
        </a>
        <a
          href="/transactions"
          onClick={(e) => {
            e.preventDefault();
            navigate("/transactions");
          }}
          className={`nav-link ${
            currentPage === "transactions" ? "active" : ""
          }`}
          data-testid="nav-transactions"
        >
          <span className="nav-icon">💳</span>
          Transactions
        </a>
      </nav>

      <div className="sidebar-footer">
        <div className="merchant-info">
          <p className="merchant-email" data-testid="merchant-email">
            {merchant?.email}
          </p>
          <p className="merchant-id" data-testid="merchant-id">
            {merchant?.id?.slice(0, 8)}...
          </p>
        </div>
        <button
          className="logout-btn"
          onClick={handleLogout}
          data-testid="logout-button"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
