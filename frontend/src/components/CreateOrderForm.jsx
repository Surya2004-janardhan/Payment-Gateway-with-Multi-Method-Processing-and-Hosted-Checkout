import React, { useState } from "react";
import { ordersApi } from "../services/api";

function CreateOrderForm({ merchant, onOrderCreated }) {
  const [formData, setFormData] = useState({
    amount: "",
    currency: "INR",
    receipt: "",
    customer_name: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [createdOrder, setCreatedOrder] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setCreatedOrder(null);

    // Validate amount - user enters rupees, we convert to paise for storage
    const amountInRupees = parseFloat(formData.amount);
    if (!formData.amount || isNaN(amountInRupees) || amountInRupees < 1) {
      setError("Amount must be at least ₹1.00");
      setLoading(false);
      return;
    }
    // Convert rupees to paise (smallest currency unit) for API
    const amountInPaise = Math.round(amountInRupees * 100);

    try {
      // Build order payload per requirements - amount in paise
      const orderPayload = {
        amount: amountInPaise,
        currency: formData.currency,
      };

      // Add optional receipt field
      if (formData.receipt) {
        orderPayload.receipt = formData.receipt;
      }

      // Add optional notes field (JSON object with customer info)
      if (formData.customer_name) {
        orderPayload.notes = {
          customer_name: formData.customer_name,
        };
      }

      console.log("Creating order with payload:", orderPayload);
      const response = await ordersApi.createOrder(orderPayload);
      console.log("Order created successfully:", response);

      if (response && response.id) {
        setCreatedOrder(response);
        onOrderCreated(response);
        setFormData({
          amount: "",
          currency: "INR",
          receipt: "",
          customer_name: "",
        });
        setError("");
      }
    } catch (err) {
      console.error("Order creation error:", err);
      const errorMsg =
        err.response?.data?.error?.description ||
        err.response?.data?.message ||
        err.message ||
        "Failed to create order. Please try again.";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoToCheckout = () => {
    if (createdOrder) {
      // Checkout page runs on port 3001
      window.open(
        `http://localhost:3001/checkout?order_id=${createdOrder.id}`,
        "_blank"
      );
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-8 mb-8">
      <form onSubmit={handleSubmit} data-testid="create-order-form">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Create New Order
        </h2>

        {error && (
          <div
            className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg"
            data-testid="error-message"
          >
            {error}
          </div>
        )}

        {createdOrder && (
          <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
            <p className="font-semibold">Order Created Successfully!</p>
            <p className="text-sm mt-1">
              Order ID:{" "}
              <code className="bg-green-200 px-1 rounded">
                {createdOrder.id}
              </code>
            </p>
            <p className="text-sm">
              Amount: ₹{(createdOrder.amount / 100).toFixed(2)}
            </p>
            <button
              type="button"
              onClick={handleGoToCheckout}
              className="mt-3 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              Go to Checkout Page →
            </button>
          </div>
        )}

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label
                className="block text-sm font-semibold text-gray-700 mb-2"
                htmlFor="amount"
              >
                Amount (₹) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                id="amount"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                placeholder="e.g., 500 for ₹500"
                required
                step="0.01"
                min="1"
                disabled={loading}
                data-testid="amount-input"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
              <p className="text-xs text-gray-500 mt-1">
                Enter amount in Rupees (min ₹1.00)
              </p>
            </div>

            <div>
              <label
                className="block text-sm font-semibold text-gray-700 mb-2"
                htmlFor="currency"
              >
                Currency
              </label>
              <select
                id="currency"
                name="currency"
                value={formData.currency}
                onChange={handleChange}
                disabled={true}
                data-testid="currency-select"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
              >
                <option value="INR">INR (Indian Rupee)</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Only INR is supported
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label
                className="block text-sm font-semibold text-gray-700 mb-2"
                htmlFor="receipt"
              >
                Receipt ID (optional)
              </label>
              <input
                type="text"
                id="receipt"
                name="receipt"
                value={formData.receipt}
                onChange={handleChange}
                placeholder="e.g., receipt_123"
                disabled={loading}
                data-testid="receipt-input"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label
                className="block text-sm font-semibold text-gray-700 mb-2"
                htmlFor="customer_name"
              >
                Customer Name (optional)
              </label>
              <input
                type="text"
                id="customer_name"
                name="customer_name"
                value={formData.customer_name}
                onChange={handleChange}
                placeholder="Enter customer name"
                disabled={loading}
                data-testid="customer-name-input"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            data-testid="submit-button"
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-3 rounded-lg hover:shadow-lg transform hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Creating..." : "Create Order"}
          </button>
        </div>
      </form>

      {/* Next Steps Guide */}
      {!createdOrder && (
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-2">📋 Payment Flow</h3>
          <ol className="text-sm text-blue-700 list-decimal list-inside space-y-1">
            <li>Create an order with amount (in paise, e.g., 50000 = ₹500)</li>
            <li>Click "Go to Checkout Page" to open payment page</li>
            <li>Customer selects payment method (UPI or Card)</li>
            <li>Payment is processed and status is updated</li>
          </ol>
        </div>
      )}
    </div>
  );
}

export default CreateOrderForm;
