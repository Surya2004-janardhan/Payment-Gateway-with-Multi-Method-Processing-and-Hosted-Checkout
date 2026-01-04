import React from "react";
import "./OrderSummary.css";

function OrderSummary({ order }) {
  return (
    <div className="order-summary" data-testid="order-summary">
      <h2 data-testid="summary-title">Order Summary</h2>

      <div className="summary-item">
        <span className="label" data-testid="order-id-label">
          Order ID:
        </span>
        <span className="value" data-testid="order-id-value">
          {order?.id}
        </span>
      </div>

      <div className="summary-item">
        <span className="label" data-testid="amount-label">
          Amount:
        </span>
        <span className="value amount" data-testid="amount-value">
          ₹{(order?.amount / 100).toFixed(2)}
        </span>
      </div>

      <div className="summary-item">
        <span className="label" data-testid="currency-label">
          Currency:
        </span>
        <span className="value" data-testid="currency-value">
          {order?.currency}
        </span>
      </div>

      <div className="summary-item">
        <span className="label" data-testid="status-label">
          Status:
        </span>
        <span className="value" data-testid="status-value">
          <span className={`badge status-${order?.status}`}>
            {order?.status}
          </span>
        </span>
      </div>

      <div className="summary-divider"></div>

      <div className="summary-info" data-testid="security-info">
        <div className="info-item">
          <span className="info-icon">🔒</span>
          <span>SSL Secure Payment</span>
        </div>
        <div className="info-item">
          <span className="info-icon">✓</span>
          <span>PCI DSS Compliant</span>
        </div>
        <div className="info-item">
          <span className="info-icon">💳</span>
          <span>Multiple Payment Methods</span>
        </div>
      </div>
    </div>
  );
}

export default OrderSummary;
