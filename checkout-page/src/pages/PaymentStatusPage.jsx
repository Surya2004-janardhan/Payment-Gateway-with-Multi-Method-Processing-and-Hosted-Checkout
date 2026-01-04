import React from "react";
import { useNavigate } from "react-router-dom";

function PaymentStatusPage({ status }) {
  const navigate = useNavigate();
  const isSuccess = status?.status === "success" || status?.status === "captured";

  return (
    <div data-testid="payment-status-page" className="flex justify-center items-center min-h-screen bg-gray-50 px-4">
      <div className="bg-white rounded-lg shadow-2xl p-12 text-center max-w-md w-full">
        <div className={`flex justify-center mb-6 text-6xl ${isSuccess ? "text-green-500" : "text-red-500"}`}>
          {isSuccess ? "" : ""}
        </div>

        <h1 data-testid="status-title" className={`text-3xl font-bold mb-4 ${isSuccess ? "text-green-600" : "text-red-600"}`}>
          {isSuccess ? "Payment Successful!" : "Payment Failed"}
        </h1>

        <p data-testid="status-message" className="text-gray-600 mb-6">
          {status?.message || (isSuccess ? "Your payment has been processed successfully." : "Your payment could not be processed.")}
        </p>

        {status?.transaction_id && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Transaction ID</p>
            <p data-testid="transaction-id" className="text-lg font-mono font-semibold text-gray-900">{status.transaction_id}</p>
          </div>
        )}

        <div className="flex gap-4">
          <button
            onClick={() => navigate("/")}
            data-testid="home-button"
            className="flex-1 px-6 py-2 bg-gray-500 text-white rounded-lg font-semibold hover:bg-gray-600 transition-colors"
          >
            Go to Home
          </button>
          <button
            onClick={() => window.print()}
            data-testid="print-button"
            className="flex-1 px-6 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
          >
            Print Receipt
          </button>
        </div>
      </div>
    </div>
  );
}

export default PaymentStatusPage;
