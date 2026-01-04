import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import CreateOrderForm from "../components/CreateOrderForm";
import "./HomePage.css";

function HomePage({ merchant, onLogout }) {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [showCreateOrder, setShowCreateOrder] = useState(false);

  const handleOrderCreated = (newOrder) => {
    setOrders([newOrder, ...orders]);
    setShowCreateOrder(false);
  };

  return (
    <div className="home-container">
      <Sidebar merchant={merchant} onLogout={onLogout} currentPage="home" />

      <div className="main-content">
        <header className="page-header">
          <h1 data-testid="home-title">Dashboard</h1>
          <button
            className="create-btn"
            onClick={() => setShowCreateOrder(!showCreateOrder)}
            data-testid="create-order-button"
          >
            {showCreateOrder ? "Cancel" : "Create Order"}
          </button>
        </header>

        {showCreateOrder && (
          <CreateOrderForm
            merchant={merchant}
            onOrderCreated={handleOrderCreated}
            data-testid="create-order-form"
          />
        )}

        <div className="dashboard-grid">
          <div className="card stats-card">
            <div className="stat">
              <div className="stat-label" data-testid="total-orders-label">
                Total Orders
              </div>
              <div className="stat-value" data-testid="total-orders-value">
                {orders.length}
              </div>
            </div>
          </div>

          <div className="card stats-card">
            <div className="stat">
              <div className="stat-label" data-testid="total-amount-label">
                Total Amount
              </div>
              <div className="stat-value" data-testid="total-amount-value">
                ₹
                {orders
                  .reduce((sum, o) => sum + (o.amount || 0), 0)
                  .toLocaleString()}
              </div>
            </div>
          </div>

          <div className="card stats-card">
            <div className="stat">
              <div className="stat-label" data-testid="api-key-label">
                API Key
              </div>
              <div className="stat-value-small" data-testid="api-key-display">
                {merchant?.api_key?.slice(0, 15)}...
              </div>
            </div>
          </div>
        </div>

        <div className="card recent-orders">
          <h2 data-testid="recent-orders-title">Recent Orders</h2>
          {orders.length === 0 ? (
            <p className="empty-state" data-testid="no-orders-message">
              No orders yet. Create one to get started!
            </p>
          ) : (
            <table className="orders-table" data-testid="orders-table">
              <thead>
                <tr>
                  <th data-testid="table-header-id">Order ID</th>
                  <th data-testid="table-header-amount">Amount</th>
                  <th data-testid="table-header-currency">Currency</th>
                  <th data-testid="table-header-status">Status</th>
                  <th data-testid="table-header-created">Created At</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} data-testid={`order-row-${order.id}`}>
                    <td data-testid={`order-id-${order.id}`}>{order.id}</td>
                    <td data-testid={`order-amount-${order.id}`}>
                      ₹{order.amount}
                    </td>
                    <td data-testid={`order-currency-${order.id}`}>
                      {order.currency}
                    </td>
                    <td data-testid={`order-status-${order.id}`}>
                      <span className={`status-badge status-${order.status}`}>
                        {order.status}
                      </span>
                    </td>
                    <td data-testid={`order-created-${order.id}`}>
                      {new Date(order.created_at).toLocaleDateString()}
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

export default HomePage;
