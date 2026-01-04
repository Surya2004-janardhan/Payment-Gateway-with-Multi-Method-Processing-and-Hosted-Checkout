import React, { useState, useEffect } from "react";
import axios from "axios";
import OrderSummary from "../components/OrderSummary";
import PaymentForm from "../components/PaymentForm";

function CheckoutPage() {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const urlParams = new URLSearchParams(window.location.search);
  const orderId = urlParams.get("orderId");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await axios.get(`/api/v1/orders/\${orderId}`);
        setOrder(response.data);
      } catch (err) {
        setError("Failed to load order details");
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  if (loading) {
    return (
      <div data-testid="loading-message" className="flex justify-center items-center min-h-screen">
        <div className="text-lg text-gray-600">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div data-testid="error-message" className="flex justify-center items-center min-h-screen">
        <div className="text-lg text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div data-testid="checkout-page" className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <h1 data-testid="checkout-title" className="text-4xl font-bold text-gray-900 mb-8">Checkout</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {order && (
            <>
              <OrderSummary order={order} />
              <PaymentForm order={order} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default CheckoutPage;
