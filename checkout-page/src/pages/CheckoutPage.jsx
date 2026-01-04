import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import PaymentForm from "../components/PaymentForm";
import OrderSummary from "../components/OrderSummary";
import "./CheckoutPage.css";

function CheckoutPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        if (orderId) {
          const response = await axios.get(
            `http://localhost:8000/api/v1/orders/${orderId}/public`
          );
          setOrder(response.data);
        } else {
          // Demo order
          setOrder({
            id: "order_demo123",
            amount: 50000,
            currency: "INR",
            status: "created",
            created_at: new Date().toISOString(),
          });
        }
      } catch (err) {
        setError("Failed to load order details");
        console.error("Order fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  const handlePaymentSuccess = (paymentId) => {
    navigate(`/payment-status/${paymentId}`);
  };

  if (loading) {
    return (
      <div className="checkout-container">
        <div className="loading" data-testid="checkout-loading">
          Loading order details...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="checkout-container">
        <div className="error-message" data-testid="checkout-error">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      <div className="checkout-header">
        <h1 data-testid="checkout-title">Secure Checkout</h1>
      </div>

      <div className="checkout-content">
        <OrderSummary order={order} data-testid="order-summary" />
        <PaymentForm
          order={order}
          onPaymentSuccess={handlePaymentSuccess}
          data-testid="payment-form"
        />
      </div>
    </div>
  );
}

export default CheckoutPage;
