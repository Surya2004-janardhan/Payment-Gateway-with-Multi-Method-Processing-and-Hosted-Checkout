import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import CreateOrderForm from "../components/CreateOrderForm";

function HomePage({ merchant, onLogout }) {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [showCreateOrder, setShowCreateOrder] = useState(false);

  const handleOrderCreated = (newOrder) => {
    setOrders([newOrder, ...orders]);
    setShowCreateOrder(false);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar
        merchant={merchant}
        onLogout={onLogout}
        currentPage="dashboard"
      />

      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="flex justify-between items-center mb-8">
            <h1
              data-testid="home-title"
              className="text-4xl font-bold text-gray-900"
            >
              Dashboard
            </h1>
            <button
              className="px-6 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:shadow-lg transform hover:-translate-y-0.5 transition-all font-semibold"
              onClick={() => setShowCreateOrder(!showCreateOrder)}
              data-testid="create-order-button"
            >
              {showCreateOrder ? "Cancel" : "Create Order"}
            </button>
          </div>

          {showCreateOrder && (
            <CreateOrderForm
              merchant={merchant}
              onOrderCreated={handleOrderCreated}
              data-testid="create-order-form"
            />
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-center">
                <div
                  className="text-sm font-semibold text-gray-600 uppercase mb-2"
                  data-testid="total-orders-label"
                >
                  Total Orders
                </div>
                <div
                  className="text-4xl font-bold text-indigo-600"
                  data-testid="total-orders-value"
                >
                  {orders.length}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-center">
                <div
                  className="text-sm font-semibold text-gray-600 uppercase mb-2"
                  data-testid="total-amount-label"
                >
                  Total Amount
                </div>
                <div
                  className="text-4xl font-bold text-indigo-600"
                  data-testid="total-amount-value"
                >
                  ?
                  {orders
                    .reduce((sum, o) => sum + (o.amount || 0), 0)
                    .toLocaleString()}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-center">
                <div
                  className="text-sm font-semibold text-gray-600 uppercase mb-2"
                  data-testid="api-key-label"
                >
                  API Key
                </div>
                <div
                  className="text-sm font-mono text-gray-700 break-all"
                  data-testid="api-key-display"
                >
                  {merchant?.api_key?.slice(0, 15)}...
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2
                data-testid="recent-orders-title"
                className="text-xl font-bold text-gray-900"
              >
                Recent Orders
              </h2>
            </div>
            {orders.length === 0 ? (
              <p
                className="text-center py-8 text-gray-500"
                data-testid="no-orders-message"
              >
                No orders yet. Create one to get started!
              </p>
            ) : (
              <table className="w-full" data-testid="orders-table">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th
                      className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider"
                      data-testid="table-header-id"
                    >
                      Order ID
                    </th>
                    <th
                      className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider"
                      data-testid="table-header-amount"
                    >
                      Amount
                    </th>
                    <th
                      className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider"
                      data-testid="table-header-currency"
                    >
                      Currency
                    </th>
                    <th
                      className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider"
                      data-testid="table-header-status"
                    >
                      Status
                    </th>
                    <th
                      className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider"
                      data-testid="table-header-created"
                    >
                      Created At
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      className="hover:bg-gray-50"
                      data-testid={`order-row-${order.id}`}
                    >
                      <td
                        className="px-6 py-4 text-sm text-gray-900"
                        data-testid={`order-id-${order.id}`}
                      >
                        {order.id}
                      </td>
                      <td
                        className="px-6 py-4 text-sm text-gray-900"
                        data-testid={`order-amount-${order.id}`}
                      >
                        ?{order.amount}
                      </td>
                      <td
                        className="px-6 py-4 text-sm text-gray-900"
                        data-testid={`order-currency-${order.id}`}
                      >
                        {order.currency}
                      </td>
                      <td
                        className="px-6 py-4 text-sm"
                        data-testid={`order-status-${order.id}`}
                      >
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            order.status === "created"
                              ? "bg-blue-100 text-blue-800"
                              : order.status === "processing"
                              ? "bg-yellow-100 text-yellow-800"
                              : order.status === "captured"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td
                        className="px-6 py-4 text-sm text-gray-900"
                        data-testid={`order-created-${order.id}`}
                      >
                        {new Date(order.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
