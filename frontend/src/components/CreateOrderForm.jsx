import React, { useState } from "react";
import { ordersApi } from "../services/api";

function CreateOrderForm({ merchant, onOrderCreated }) {
  const [formData, setFormData] = useState({
    amount: "",
    currency: "INR",
    description: "",
    customer_name: "",
    customer_email: "",
    customer_contact: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Validate amount
    const amount = parseInt(formData.amount);
    if (!formData.amount || isNaN(amount) || amount < 100) {
      setError("Amount must be at least ₹1.00 (100 paise)");
      setLoading(false);
      return;
    }

    // Validate currency
    if (!formData.currency) {
      setError("Please select a currency");
      setLoading(false);
      return;
    }

    try {
      // Send only required fields to API (as per requirements.txt)
      const orderPayload = {
        amount: amount,
        currency: formData.currency,
        // Optional fields
        ...(formData.description && {
          notes: { description: formData.description },
        }),
      };

      console.log("Creating order with payload:", orderPayload);
      const response = await ordersApi.createOrder(orderPayload);
      console.log("Order created successfully:", response);

      if (response && response.id) {
        onOrderCreated(response);
        setFormData({
          amount: "",
          currency: "INR",
          description: "",
          customer_name: "",
          customer_email: "",
          customer_contact: "",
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

  return (
    <form
      onSubmit={handleSubmit}
      data-testid="create-order-form"
      className="bg-white rounded-lg shadow p-8 mb-8"
    >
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

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              className="block text-sm font-semibold text-gray-700 mb-2"
              htmlFor="amount"
            >
              Amount (INR) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              id="amount"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="Enter amount"
              required
              disabled={loading}
              data-testid="amount-input"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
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
              disabled={loading}
              data-testid="currency-select"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              <option value="INR">INR</option>
              <option value="USD">USD</option>
            </select>
          </div>
        </div>

        <div>
          <label
            className="block text-sm font-semibold text-gray-700 mb-2"
            htmlFor="description"
          >
            Description
          </label>
          <input
            type="text"
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter order description"
            disabled={loading}
            data-testid="description-input"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label
              className="block text-sm font-semibold text-gray-700 mb-2"
              htmlFor="customer_name"
            >
              Customer Name
            </label>
            <input
              type="text"
              id="customer_name"
              name="customer_name"
              value={formData.customer_name}
              onChange={handleChange}
              placeholder="Enter name"
              disabled={loading}
              data-testid="customer-name-input"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
          </div>

          <div>
            <label
              className="block text-sm font-semibold text-gray-700 mb-2"
              htmlFor="customer_email"
            >
              Email
            </label>
            <input
              type="email"
              id="customer_email"
              name="customer_email"
              value={formData.customer_email}
              onChange={handleChange}
              placeholder="Enter email"
              disabled={loading}
              data-testid="customer-email-input"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
          </div>

          <div>
            <label
              className="block text-sm font-semibold text-gray-700 mb-2"
              htmlFor="customer_contact"
            >
              Contact
            </label>
            <input
              type="tel"
              id="customer_contact"
              name="customer_contact"
              value={formData.customer_contact}
              onChange={handleChange}
              placeholder="Enter contact"
              disabled={loading}
              data-testid="customer-contact-input"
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
  );
}

export default CreateOrderForm;
