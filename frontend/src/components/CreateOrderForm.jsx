import React, { useState } from "react";
import axios from "axios";
import "./CreateOrderForm.css";

function CreateOrderForm({ merchant, onOrderCreated }) {
  const [formData, setFormData] = useState({
    amount: "",
    currency: "INR",
    receipt: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const payload = {
        amount: parseInt(formData.amount, 10),
        currency: formData.currency,
        receipt: formData.receipt || undefined,
        notes: formData.notes ? { description: formData.notes } : undefined,
      };

      const response = await axios.post(
        "http://localhost:8000/api/v1/orders",
        payload,
        {
          headers: {
            "x-api-key": merchant.api_key,
            "x-api-secret": merchant.api_secret,
          },
        }
      );

      const newOrder = response.data;
      onOrderCreated(newOrder);
      setFormData({
        amount: "",
        currency: "INR",
        receipt: "",
        notes: "",
      });
    } catch (err) {
      setError(
        err.response?.data?.error?.description || "Failed to create order"
      );
      console.error("Order creation error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="create-order-form"
      onSubmit={handleSubmit}
      data-testid="create-order-form"
    >
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="amount" data-testid="amount-label">
            Amount (in Paise)
          </label>
          <input
            id="amount"
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            placeholder="e.g., 50000 (for ₹500)"
            required
            data-testid="amount-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="currency" data-testid="currency-label">
            Currency
          </label>
          <select
            id="currency"
            name="currency"
            value={formData.currency}
            onChange={handleChange}
            data-testid="currency-select"
          >
            <option value="INR">INR</option>
            <option value="USD">USD</option>
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="receipt" data-testid="receipt-label">
            Receipt ID (Optional)
          </label>
          <input
            id="receipt"
            type="text"
            name="receipt"
            value={formData.receipt}
            onChange={handleChange}
            placeholder="e.g., receipt-001"
            data-testid="receipt-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="notes" data-testid="notes-label">
            Notes (Optional)
          </label>
          <input
            id="notes"
            type="text"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="e.g., Order description"
            data-testid="notes-input"
          />
        </div>
      </div>

      {error && (
        <div className="error-message" data-testid="create-order-error">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="submit-btn"
        data-testid="create-order-submit"
      >
        {loading ? "Creating..." : "Create Order"}
      </button>
    </form>
  );
}

export default CreateOrderForm;
