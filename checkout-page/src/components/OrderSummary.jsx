import React from "react";

function OrderSummary({ order }) {
  // Parse notes if it's a string
  const notes =
    typeof order.notes === "string"
      ? JSON.parse(order.notes || "{}")
      : order.notes || {};

  return (
    <div
      data-test-id="order-summary"
      className="bg-white rounded-lg shadow p-6 sticky top-20"
    >
      <h2>Complete Payment</h2>

      <div className="space-y-4">
        <div className="flex justify-between pb-4 border-b border-gray-200">
          <span>Order ID: </span>
          <span data-test-id="order-id" className="font-semibold text-gray-900">
            {order.id}
          </span>
        </div>

        {notes.customer_name && (
          <div className="flex justify-between pb-4 border-b border-gray-200">
            <span className="text-gray-600">Customer</span>
            <span className="font-semibold text-gray-900">
              {notes.customer_name}
            </span>
          </div>
        )}

        {order.receipt && (
          <div className="flex justify-between pb-4 border-b border-gray-200">
            <span className="text-gray-600">Receipt</span>
            <span className="font-semibold text-gray-900">{order.receipt}</span>
          </div>
        )}

        <div className="flex justify-between pt-4 border-t-2 border-gray-300">
          <span className="text-lg font-bold text-gray-900">Total Amount</span>
          <span
            data-test-id="order-amount"
            className="text-2xl font-bold text-indigo-600"
          >
            ₹{(order.amount / 100).toFixed(2)}
          </span>
        </div>

        <div className="flex justify-between pt-4">
          <span className="text-gray-600">Status</span>
          <span
            className={`px-3 py-1 rounded-full text-sm font-semibold ${
              order.status === "created"
                ? "bg-blue-100 text-blue-800"
                : order.status === "processing"
                ? "bg-yellow-100 text-yellow-800"
                : order.status === "paid"
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {order.status}
          </span>
        </div>
      </div>
    </div>
  );
}

export default OrderSummary;
