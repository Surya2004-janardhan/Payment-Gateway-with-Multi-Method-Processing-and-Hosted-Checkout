import React, { useState } from "react";
import axios from "axios";
import "./PaymentForm.css";

function PaymentForm({ order, onPaymentSuccess }) {
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [formData, setFormData] = useState({
    vpa: "",
    cardNumber: "",
    expiryMonth: "",
    expiryYear: "",
    cvv: "",
    holderName: "",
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
        order_id: order.id,
        method: paymentMethod,
      };

      if (paymentMethod === "upi") {
        if (!formData.vpa) {
          throw new Error("VPA is required");
        }
        payload.vpa = formData.vpa;
      } else {
        if (
          !formData.cardNumber ||
          !formData.expiryMonth ||
          !formData.expiryYear ||
          !formData.cvv ||
          !formData.holderName
        ) {
          throw new Error("All card fields are required");
        }
        payload.card = {
          number: formData.cardNumber.replace(/\s/g, ""),
          expiry_month: formData.expiryMonth,
          expiry_year: formData.expiryYear,
          cvv: formData.cvv,
          holder_name: formData.holderName,
        };
      }

      const response = await axios.post(
        "http://localhost:8000/api/v1/payments/public",
        payload
      );

      const payment = response.data;
      onPaymentSuccess(payment.id);
    } catch (err) {
      setError(err.message || "Failed to process payment");
      console.error("Payment error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="payment-form"
      onSubmit={handleSubmit}
      data-testid="payment-form"
    >
      <h2 data-testid="payment-title">Payment Method</h2>

      <div className="payment-methods">
        <label className="method-option" data-testid="upi-option">
          <input
            type="radio"
            name="method"
            value="upi"
            checked={paymentMethod === "upi"}
            onChange={(e) => setPaymentMethod(e.target.value)}
            data-testid="upi-radio"
          />
          <span className="method-label">UPI</span>
        </label>
        <label className="method-option" data-testid="card-option">
          <input
            type="radio"
            name="method"
            value="card"
            checked={paymentMethod === "card"}
            onChange={(e) => setPaymentMethod(e.target.value)}
            data-testid="card-radio"
          />
          <span className="method-label">Credit/Debit Card</span>
        </label>
      </div>

      {paymentMethod === "upi" ? (
        <div className="form-group" data-testid="upi-form">
          <label htmlFor="vpa" data-testid="vpa-label">
            UPI ID
          </label>
          <input
            id="vpa"
            type="text"
            name="vpa"
            value={formData.vpa}
            onChange={handleChange}
            placeholder="e.g., user@upi"
            required
            data-testid="vpa-input"
          />
        </div>
      ) : (
        <div className="card-form" data-testid="card-form">
          <div className="form-group">
            <label htmlFor="cardNumber" data-testid="card-number-label">
              Card Number
            </label>
            <input
              id="cardNumber"
              type="text"
              name="cardNumber"
              value={formData.cardNumber}
              onChange={handleChange}
              placeholder="1234 5678 9012 3456"
              required
              maxLength="19"
              data-testid="card-number-input"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="expiryMonth" data-testid="expiry-month-label">
                Month
              </label>
              <input
                id="expiryMonth"
                type="text"
                name="expiryMonth"
                value={formData.expiryMonth}
                onChange={handleChange}
                placeholder="MM"
                maxLength="2"
                required
                data-testid="expiry-month-input"
              />
            </div>
            <div className="form-group">
              <label htmlFor="expiryYear" data-testid="expiry-year-label">
                Year
              </label>
              <input
                id="expiryYear"
                type="text"
                name="expiryYear"
                value={formData.expiryYear}
                onChange={handleChange}
                placeholder="YY"
                maxLength="2"
                required
                data-testid="expiry-year-input"
              />
            </div>
            <div className="form-group">
              <label htmlFor="cvv" data-testid="cvv-label">
                CVV
              </label>
              <input
                id="cvv"
                type="text"
                name="cvv"
                value={formData.cvv}
                onChange={handleChange}
                placeholder="123"
                maxLength="4"
                required
                data-testid="cvv-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="holderName" data-testid="holder-name-label">
              Cardholder Name
            </label>
            <input
              id="holderName"
              type="text"
              name="holderName"
              value={formData.holderName}
              onChange={handleChange}
              placeholder="John Doe"
              required
              data-testid="holder-name-input"
            />
          </div>
        </div>
      )}

      {error && (
        <div className="error-message" data-testid="payment-error">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="pay-btn"
        data-testid="pay-button"
      >
        {loading ? "Processing..." : `Pay ₹${(order?.amount / 100).toFixed(2)}`}
      </button>

      <p className="disclaimer" data-testid="disclaimer">
        Your payment information is secure and encrypted.
      </p>
    </form>
  );
}

export default PaymentForm;
