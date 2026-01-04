import React, { useState } from "react";
import { paymentsApi } from "../services/api";
import PaymentStatusPage from "../pages/PaymentStatusPage";

function PaymentForm({ order }) {
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [formData, setFormData] = useState({
    upi_id: "",
    card_number: "",
    card_expiry: "",
    card_cvv: "",
  });
  const [loading, setLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const paymentPayload = {
        order_id: order.id,
        method: paymentMethod,
        amount: order.amount,
        currency: order.currency,
        ...formData,
      };

      const response = await paymentsApi.createPaymentPublic(paymentPayload);
      setPaymentStatus(response);
    } catch (error) {
      setPaymentStatus({
        status: "failed",
        message: error.response?.data?.message || "Payment failed. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (paymentStatus) {
    return <PaymentStatusPage status={paymentStatus} />;
  }

  return (
    <form data-testid="payment-form" onSubmit={handlePayment} className="bg-white rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Payment Method</h2>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-4">Select Payment Method</label>
          <div className="space-y-3">
            {["upi", "card", "net_banking"].map((method) => (
              <div key={method} className="flex items-center">
                <input
                  type="radio"
                  id={method}
                  name="paymentMethod"
                  value={method}
                  checked={paymentMethod === method}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  disabled={loading}
                  data-testid={`payment-method-${method}`}
                  className="w-4 h-4 text-indigo-600 cursor-pointer disabled:cursor-not-allowed"
                />
                <label htmlFor={method} className="ml-3 text-sm font-medium text-gray-700 cursor-pointer">
                  {method === "upi" && "UPI"}
                  {method === "card" && "Credit/Debit Card"}
                  {method === "net_banking" && "Net Banking"}
                </label>
              </div>
            ))}
          </div>
        </div>

        {paymentMethod === "upi" && (
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="upi_id">
              UPI ID
            </label>
            <input
              type="text"
              id="upi_id"
              name="upi_id"
              value={formData.upi_id}
              onChange={handleChange}
              placeholder="user@upi"
              required
              disabled={loading}
              data-testid="upi-input"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
          </div>
        )}

        {paymentMethod === "card" && (
          <>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="card_number">
                Card Number
              </label>
              <input
                type="text"
                id="card_number"
                name="card_number"
                value={formData.card_number}
                onChange={handleChange}
                placeholder="1234 5678 9012 3456"
                required
                disabled={loading}
                data-testid="card-number-input"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="card_expiry">
                  Expiry Date
                </label>
                <input
                  type="text"
                  id="card_expiry"
                  name="card_expiry"
                  value={formData.card_expiry}
                  onChange={handleChange}
                  placeholder="MM/YY"
                  required
                  disabled={loading}
                  data-testid="card-expiry-input"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="card_cvv">
                  CVV
                </label>
                <input
                  type="text"
                  id="card_cvv"
                  name="card_cvv"
                  value={formData.card_cvv}
                  onChange={handleChange}
                  placeholder="123"
                  required
                  disabled={loading}
                  data-testid="card-cvv-input"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
              </div>
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={loading}
          data-testid="pay-button"
          className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold py-3 rounded-lg hover:shadow-lg transform hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Processing..." : `Pay ?${order.amount}`}
        </button>
      </div>
    </form>
  );
}

export default PaymentForm;
