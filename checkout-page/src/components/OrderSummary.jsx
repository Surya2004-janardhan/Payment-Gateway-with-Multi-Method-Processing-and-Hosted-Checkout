import React from "react";

function OrderSummary({ order }) {
  return (
    <div data-testid="order-summary" className="bg-white rounded-lg shadow p-6 sticky top-20">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Summary</h2>

      <div className="space-y-4">
        <div className="flex justify-between pb-4 border-b border-gray-200">
          <span className="text-gray-600">Order ID</span>
          <span data-testid="order-id" className="font-semibold text-gray-900">{order.id}</span>
        </div>

        <div className="flex justify-between pb-4 border-b border-gray-200">
          <span className="text-gray-600">Customer Name</span>
          <span data-testid="customer-name" className="font-semibold text-gray-900">{order.customer_name}</span>
        </div>

        <div className="flex justify-between pb-4 border-b border-gray-200">
          <span className="text-gray-600">Email</span>
          <span data-testid="customer-email" className="font-semibold text-gray-900">{order.customer_email}</span>
        </div>

        <div className="flex justify-between pb-4 border-b border-gray-200">
          <span className="text-gray-600">Description</span>
          <span data-testid="order-description" className="font-semibold text-gray-900">{order.description}</span>
        </div>

        <div className="flex justify-between pt-4 border-t-2 border-gray-300">
          <span className="text-lg font-bold text-gray-900">Total Amount</span>
          <span data-testid="order-amount" className="text-2xl font-bold text-indigo-600">
            ?{order.amount} {order.currency}
          </span>
        </div>

        <div className="flex justify-between pt-4">
          <span className="text-gray-600">Status</span>
          <span data-testid="order-status" className={`px-3 py-1 rounded-full text-sm font-semibold ${
            order.status === "created" ? "bg-blue-100 text-blue-800" :
            order.status === "processing" ? "bg-yellow-100 text-yellow-800" :
            order.status === "captured" ? "bg-green-100 text-green-800" :
            "bg-red-100 text-red-800"
          }`}>
            {order.status}
          </span>
        </div>
      </div>
    </div>
  );
}

export default OrderSummary;
