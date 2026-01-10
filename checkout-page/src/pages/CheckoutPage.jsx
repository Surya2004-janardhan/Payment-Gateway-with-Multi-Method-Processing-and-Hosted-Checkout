import React, { useState, useEffect } from "react";
import { ordersApi } from "../services/api";
import OrderSummary from "../components/OrderSummary";
import PaymentForm from "../components/PaymentForm";

function CheckoutPage() {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const urlParams = new URLSearchParams(window.location.search);
  // Support both order_id and orderId params
  const orderId = urlParams.get("order_id") || urlParams.get("orderId");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        if (!orderId) {
          setError("Order ID is required");
          setLoading(false);
          return;
        }

        const response = await ordersApi.getOrderPublic(orderId);
        setOrder(response);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load order details");
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  if (loading) {
    return (
      <div
        data-testid="loading-message"
        className="flex justify-center items-center min-h-screen bg-gray-50"
      >
        <div className="text-lg text-gray-600">Loading order...</div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div
        data-testid="error-message"
        className="flex justify-center items-center min-h-screen bg-gray-50"
      >
        <div className="text-lg text-red-600 bg-white p-8 rounded-lg shadow">
          {error || "Order not found"}
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="checkout-page"
      className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-6xl mx-auto">
        <h1
          data-testid="checkout-title"
          className="text-4xl font-bold text-gray-900 mb-8"
        >
          Checkout
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <OrderSummary order={order} />
          <PaymentForm order={order} />
        </div>
      </div>
    </div>
  );
}

export default CheckoutPage;
