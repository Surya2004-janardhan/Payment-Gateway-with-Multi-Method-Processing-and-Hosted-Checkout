import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import "./PaymentStatusPage.css";

function PaymentStatusPage() {
  const { paymentId } = useParams();
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPayment = async () => {
      try {
        // In a real scenario, this would need API key/secret
        // For demo, we'll just show a success message
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setPayment({
          id: paymentId,
          status: "captured",
          amount: 50000,
          currency: "INR",
          method: "upi",
        });
      } catch (err) {
        setError("Failed to load payment status");
        console.error("Payment fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPayment();
  }, [paymentId]);

  if (loading) {
    return (
      <div className="status-container">
        <div className="loading" data-testid="status-loading">
          Processing payment...
        </div>
      </div>
    );
  }

  return (
    <div className="status-container">
      <div className="status-card">
        <div
          className={`status-icon status-${payment?.status}`}
          data-testid="status-icon"
        >
          {payment?.status === "captured" ? "✓" : "✗"}
        </div>

        <h1 data-testid="status-title">
          {payment?.status === "captured"
            ? "Payment Successful!"
            : "Payment Failed"}
        </h1>

        <div className="payment-details">
          <div className="detail-row">
            <span className="detail-label" data-testid="payment-id-label">
              Payment ID:
            </span>
            <span className="detail-value" data-testid="payment-id-value">
              {payment?.id}
            </span>
          </div>
          <div className="detail-row">
            <span className="detail-label" data-testid="amount-label">
              Amount:
            </span>
            <span className="detail-value" data-testid="amount-value">
              ₹{(payment?.amount / 100).toFixed(2)}
            </span>
          </div>
          <div className="detail-row">
            <span className="detail-label" data-testid="method-label">
              Method:
            </span>
            <span className="detail-value" data-testid="method-value">
              {payment?.method?.toUpperCase()}
            </span>
          </div>
        </div>

        <div className="actions">
          <button
            className="action-btn primary"
            onClick={() => (window.location.href = "/")}
            data-testid="back-to-checkout"
          >
            Back to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}

export default PaymentStatusPage;
