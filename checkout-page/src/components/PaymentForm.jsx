import React, { useState, useEffect } from "react";
import { paymentsApi } from "../services/api";

function PaymentForm({ order }) {
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [vpa, setVpa] = useState("");
  const [cardData, setCardData] = useState({
    number: "",
    expiry_month: "",
    expiry_year: "",
    cvv: "",
    holder_name: "",
  });
  const [loading, setLoading] = useState(false);
  const [paymentResult, setPaymentResult] = useState(null);
  const [pollingPaymentId, setPollingPaymentId] = useState(null);

  // Poll for payment status every 2 seconds
  useEffect(() => {
    if (!pollingPaymentId) return;

    const pollInterval = setInterval(async () => {
      try {
        const response = await paymentsApi.getPaymentPublic(pollingPaymentId);
        if (response.status === "success" || response.status === "failed") {
          clearInterval(pollInterval);
          setPaymentResult(response);
          setLoading(false);
        }
      } catch (error) {
        console.error("Polling error:", error);
      }
    }, 2000);

    return () => clearInterval(pollInterval);
  }, [pollingPaymentId]);

  const formatAmount = (amount) => {
    return `₹${(amount / 100).toFixed(2)}`;
  };

  const handleUPISubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        order_id: order.id,
        method: "upi",
        vpa: vpa,
      };

      const response = await paymentsApi.createPaymentPublic(payload);

      if (response.status === "processing") {
        setPollingPaymentId(response.id);
      } else {
        setPaymentResult(response);
        setLoading(false);
      }
    } catch (error) {
      setPaymentResult({
        status: "failed",
        error_description:
          error.response?.data?.error?.description ||
          "Payment failed. Please try again.",
      });
      setLoading(false);
    }
  };

  const handleCardSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        order_id: order.id,
        method: "card",
        card: {
          number: cardData.number.replace(/\s/g, ""),
          expiry_month: cardData.expiry_month,
          expiry_year: cardData.expiry_year,
          cvv: cardData.cvv,
          holder_name: cardData.holder_name,
        },
      };

      const response = await paymentsApi.createPaymentPublic(payload);

      if (response.status === "processing") {
        setPollingPaymentId(response.id);
      } else {
        setPaymentResult(response);
        setLoading(false);
      }
    } catch (error) {
      setPaymentResult({
        status: "failed",
        error_description:
          error.response?.data?.error?.description ||
          "Payment failed. Please try again.",
      });
      setLoading(false);
    }
  };

  const handleRetry = () => {
    setPaymentResult(null);
    setPollingPaymentId(null);
    setPaymentMethod(null);
    setVpa("");
    setCardData({
      number: "",
      expiry_month: "",
      expiry_year: "",
      cvv: "",
      holder_name: "",
    });
  };

  // Success State - check FIRST before loading
  if (paymentResult?.status === "success") {
    return (
      <div
        data-test-id="success-state"
        className="bg-white rounded-lg shadow p-6 text-center"
      >
        <div className="text-green-500 text-6xl mb-4">✓</div>
        <h2 className="text-2xl font-bold text-green-600 mb-4">
          Payment Successful!
        </h2>
        <div className="mb-4">
          <span>Payment ID: </span>
          <span data-test-id="payment-id" className="font-semibold">
            {paymentResult.id}
          </span>
        </div>
        <span data-test-id="success-message" className="text-gray-600">
          Your payment has been processed successfully
        </span>
      </div>
    );
  }

  // Error State - check BEFORE loading so errors show immediately
  if (paymentResult?.status === "failed") {
    return (
      <div
        data-test-id="error-state"
        className="bg-white rounded-lg shadow p-6 text-center"
      >
        <div className="text-red-500 text-6xl mb-4">✗</div>
        <h2 className="text-2xl font-bold text-red-600 mb-4">Payment Failed</h2>
        <span data-test-id="error-message" className="text-gray-600 block mb-6">
          {paymentResult.error_description || "Payment could not be processed"}
        </span>
        <button
          data-test-id="retry-button"
          onClick={handleRetry}
          className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Processing State - only show if no result yet
  if (loading) {
    return (
      <div
        data-test-id="processing-state"
        className="bg-white rounded-lg shadow p-6 text-center"
      >
        <div className="spinner mx-auto mb-4 w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
        <span
          data-test-id="processing-message"
          className="text-lg text-gray-700"
        >
          Processing payment...
        </span>
      </div>
    );
  }

  return (
    <div
      data-test-id="checkout-container"
      className="bg-white rounded-lg shadow p-6"
    >
      {/* Payment Method Selection */}
      <div data-test-id="payment-methods" className="mb-6">
        <h2 className="text-xl font-bold mb-4">Select Payment Method</h2>
        <div className="flex gap-4">
          <button
            type="button"
            data-test-id="method-upi"
            data-method="upi"
            onClick={() => setPaymentMethod("upi")}
            className={`flex-1 py-3 px-4 rounded-lg border-2 font-semibold transition-all ${
              paymentMethod === "upi"
                ? "border-indigo-600 bg-indigo-50 text-indigo-600"
                : "border-gray-300 hover:border-gray-400"
            }`}
          >
            UPI
          </button>
          <button
            type="button"
            data-test-id="method-card"
            data-method="card"
            onClick={() => setPaymentMethod("card")}
            className={`flex-1 py-3 px-4 rounded-lg border-2 font-semibold transition-all ${
              paymentMethod === "card"
                ? "border-indigo-600 bg-indigo-50 text-indigo-600"
                : "border-gray-300 hover:border-gray-400"
            }`}
          >
            Card
          </button>
        </div>
      </div>

      {/* UPI Payment Form */}
      {paymentMethod === "upi" && (
        <form data-test-id="upi-form" onSubmit={handleUPISubmit}>
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              UPI ID (VPA)
            </label>
            <input
              data-test-id="vpa-input"
              type="text"
              placeholder="username@bank"
              value={vpa}
              onChange={(e) => setVpa(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              e.g., user@paytm, john.doe@okhdfcbank
            </p>
          </div>
          <button
            data-test-id="pay-button"
            type="submit"
            className="w-full bg-green-600 text-white font-semibold py-3 rounded-lg hover:bg-green-700 transition-colors"
          >
            Pay {formatAmount(order.amount)}
          </button>
        </form>
      )}

      {/* Card Payment Form */}
      {paymentMethod === "card" && (
        <form data-test-id="card-form" onSubmit={handleCardSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Card Number
              </label>
              <input
                data-test-id="card-number-input"
                type="text"
                placeholder="Card Number"
                value={cardData.number}
                onChange={(e) => {
                  // Only allow digits and spaces for formatting
                  const val = e.target.value.replace(/[^\d\s]/g, "");
                  setCardData({ ...cardData, number: val });
                }}
                required
                maxLength={19}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Expiry (MM/YY)
              </label>
              <input
                data-test-id="expiry-input"
                type="text"
                placeholder="MM/YY"
                value={(() => {
                  if (cardData.expiry_month && cardData.expiry_year) {
                    return `${cardData.expiry_month}/${cardData.expiry_year}`;
                  } else if (cardData.expiry_month) {
                    return cardData.expiry_month;
                  }
                  return "";
                })()}
                onChange={(e) => {
                  let val = e.target.value;
                  // Remove non-digits except /
                  val = val.replace(/[^\d/]/g, "");

                  // Handle input with or without /
                  if (val.includes("/")) {
                    const parts = val.split("/");
                    setCardData({
                      ...cardData,
                      expiry_month: parts[0].slice(0, 2),
                      expiry_year: parts[1] ? parts[1].slice(0, 4) : "",
                    });
                  } else {
                    // Auto-add slash after 2 digits
                    const digits = val.replace(/\D/g, "");
                    if (digits.length <= 2) {
                      setCardData({
                        ...cardData,
                        expiry_month: digits,
                        expiry_year: "",
                      });
                    } else {
                      setCardData({
                        ...cardData,
                        expiry_month: digits.slice(0, 2),
                        expiry_year: digits.slice(2, 6),
                      });
                    }
                  }
                }}
                required
                maxLength={7}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                CVV
              </label>
              <input
                data-test-id="cvv-input"
                type="password"
                placeholder="CVV"
                value={cardData.cvv}
                onChange={(e) =>
                  setCardData({ ...cardData, cvv: e.target.value })
                }
                required
                maxLength={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Name on Card
              </label>
              <input
                data-test-id="cardholder-name-input"
                type="text"
                placeholder="Name on Card"
                value={cardData.holder_name}
                onChange={(e) =>
                  setCardData({ ...cardData, holder_name: e.target.value })
                }
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <button
            data-test-id="pay-button"
            type="submit"
            className="w-full mt-6 bg-green-600 text-white font-semibold py-3 rounded-lg hover:bg-green-700 transition-colors"
          >
            Pay {formatAmount(order.amount)}
          </button>
        </form>
      )}

      {!paymentMethod && (
        <p className="text-center text-gray-500">
          Please select a payment method above
        </p>
      )}
    </div>
  );
}

export default PaymentForm;
