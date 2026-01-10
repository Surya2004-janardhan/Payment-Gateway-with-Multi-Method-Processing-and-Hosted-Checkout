import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import CreateOrderForm from "../components/CreateOrderForm";
import { ordersApi } from "../services/api";

function HomePage({ merchant, onLogout }) {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [showCreateOrder, setShowCreateOrder] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      console.log("=== FETCHING ORDERS ===");
      console.log("Merchant available:", !!merchant);
      console.log("Merchant ID:", merchant?.id);

      const apiKey = localStorage.getItem("apiKey");
      console.log("API Key in localStorage:", apiKey ? "YES" : "NO");

      const response = await ordersApi.getOrders();
      console.log("Raw response from API:", response);
      console.log("Response type:", typeof response);
      console.log("Is array:", Array.isArray(response));

      if (Array.isArray(response)) {
        console.log("Orders count:", response.length);
        setOrders(response);
      } else {
        console.error("Response is not an array:", response);
        setOrders([]);
      }
    } catch (error) {
      console.error("=== FETCH ERROR ===");
      console.error("Error:", error);
      console.error("Error message:", error.message);
      console.error("Error response:", error.response?.data);
      console.error("Error status:", error.response?.status);
      alert("Failed to load orders: " + (error.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  };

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
            <div className="flex gap-4">
              <button
                onClick={fetchOrders}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-all font-semibold text-sm"
              >
                ↻ Refresh
              </button>
              <button
                className="px-6 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:shadow-lg transform hover:-translate-y-0.5 transition-all font-semibold"
                onClick={() => setShowCreateOrder(!showCreateOrder)}
                data-testid="create-order-button"
              >
                {showCreateOrder ? "Cancel" : "Create Order"}
              </button>
            </div>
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
                  ₹
                  {(
                    orders.reduce((sum, o) => sum + (o.amount || 0), 0) / 100
                  ).toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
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
                    <th
                      className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider"
                      data-testid="table-header-checkout"
                    >
                      Checkout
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
                        ₹{((order.amount || 0) / 100).toFixed(2)}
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
                      <td
                        className="px-6 py-4 text-sm"
                        data-testid={`order-checkout-${order.id}`}
                      >
                        <a
                          href={`http://localhost:3001/checkout?order_id=${order.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center px-3 py-1 bg-indigo-500 text-white text-xs font-semibold rounded hover:bg-indigo-600 transition-colors"
                          data-testid={`checkout-link-${order.id}`}
                        >
                          Pay →
                        </a>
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
