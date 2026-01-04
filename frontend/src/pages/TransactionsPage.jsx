import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import "./TransactionsPage.css";

function TransactionsPage({ merchant, onLogout }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    // Simulate loading transactions
    setLoading(true);
    setTimeout(() => {
      setTransactions([
        {
          id: "pay_abc123def456",
          order_id: "order_xyz789",
          amount: 50000,
          currency: "INR",
          method: "upi",
          status: "captured",
          created_at: new Date(
            Date.now() - 2 * 24 * 60 * 60 * 1000
          ).toISOString(),
        },
        {
          id: "pay_ghi789jkl012",
          order_id: "order_mno345",
          amount: 75000,
          currency: "INR",
          method: "card",
          status: "captured",
          created_at: new Date(
            Date.now() - 1 * 24 * 60 * 60 * 1000
          ).toISOString(),
        },
        {
          id: "pay_pqr456stu789",
          order_id: "order_vwx012",
          amount: 25000,
          currency: "INR",
          method: "upi",
          status: "processing",
          created_at: new Date().toISOString(),
        },
      ]);
      setLoading(false);
    }, 500);
  }, []);

  const filteredTransactions =
    filter === "all"
      ? transactions
      : transactions.filter((t) => t.status === filter);

  return (
    <div className="transactions-container">
      <Sidebar
        merchant={merchant}
        onLogout={onLogout}
        currentPage="transactions"
      />

      <div className="main-content">
        <header className="page-header">
          <h1 data-testid="transactions-title">Transactions</h1>
        </header>

        <div className="filters">
          <button
            className={`filter-btn ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
            data-testid="filter-all"
          >
            All
          </button>
          <button
            className={`filter-btn ${filter === "captured" ? "active" : ""}`}
            onClick={() => setFilter("captured")}
            data-testid="filter-captured"
          >
            Captured
          </button>
          <button
            className={`filter-btn ${filter === "processing" ? "active" : ""}`}
            onClick={() => setFilter("processing")}
            data-testid="filter-processing"
          >
            Processing
          </button>
          <button
            className={`filter-btn ${filter === "failed" ? "active" : ""}`}
            onClick={() => setFilter("failed")}
            data-testid="filter-failed"
          >
            Failed
          </button>
        </div>

        <div className="card transactions-table-container">
          {loading ? (
            <p className="loading" data-testid="loading-message">
              Loading transactions...
            </p>
          ) : filteredTransactions.length === 0 ? (
            <p className="empty-state" data-testid="no-transactions-message">
              No transactions found.
            </p>
          ) : (
            <table
              className="transactions-table"
              data-testid="transactions-table"
            >
              <thead>
                <tr>
                  <th data-testid="table-header-payment-id">Payment ID</th>
                  <th data-testid="table-header-order-id">Order ID</th>
                  <th data-testid="table-header-amount">Amount</th>
                  <th data-testid="table-header-method">Method</th>
                  <th data-testid="table-header-status">Status</th>
                  <th data-testid="table-header-date">Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((transaction) => (
                  <tr
                    key={transaction.id}
                    data-testid={`transaction-row-${transaction.id}`}
                  >
                    <td data-testid={`payment-id-${transaction.id}`}>
                      <code>{transaction.id}</code>
                    </td>
                    <td data-testid={`order-id-${transaction.id}`}>
                      <code>{transaction.order_id}</code>
                    </td>
                    <td data-testid={`amount-${transaction.id}`}>
                      ₹{transaction.amount.toLocaleString()}
                    </td>
                    <td data-testid={`method-${transaction.id}`}>
                      <span className="method-badge">
                        {transaction.method.toUpperCase()}
                      </span>
                    </td>
                    <td data-testid={`status-${transaction.id}`}>
                      <span
                        className={`status-badge status-${transaction.status}`}
                      >
                        {transaction.status}
                      </span>
                    </td>
                    <td data-testid={`date-${transaction.id}`}>
                      {new Date(transaction.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default TransactionsPage;
