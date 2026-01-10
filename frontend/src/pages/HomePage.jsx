import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import CreateOrderForm from "../components/CreateOrderForm";
import { ordersApi, paymentsApi } from "../services/api";

function HomePage({ merchant, onLogout }) {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [showCreateOrder, setShowCreateOrder] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [ordersData, paymentsData] = await Promise.all([
        ordersApi.getOrders(),
        paymentsApi.getPayments(),
      ]);
      setOrders(Array.isArray(ordersData) ? ordersData : []);
      setPayments(Array.isArray(paymentsData) ? paymentsData : []);
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleOrderCreated = (newOrder) => {
    setOrders([newOrder, ...orders]);
    setShowCreateOrder(false);
  };

  // Calculate stats from payments
  const totalTransactions = payments.length;
  const successfulPayments = payments.filter((p) => p.status === "success");
  const totalAmount = successfulPayments.reduce(
    (sum, p) => sum + (p.amount || 0),
    0
  );
  const successRate =
    totalTransactions > 0
      ? Math.round((successfulPayments.length / totalTransactions) * 100)
      : 0;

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
            <h1 className="text-4xl font-bold text-gray-900">Dashboard</h1>
            <div className="flex gap-4">
              <button
                onClick={fetchData}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-all font-semibold text-sm"
              >
                ↻ Refresh
              </button>
              <button
                className="px-6 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:shadow-lg transform hover:-translate-y-0.5 transition-all font-semibold"
                onClick={() => setShowCreateOrder(!showCreateOrder)}
              >
                {showCreateOrder ? "Cancel" : "Create Order"}
              </button>
            </div>
          </div>

          {showCreateOrder && (
            <CreateOrderForm
              merchant={merchant}
              onOrderCreated={handleOrderCreated}
            />
          )}

          {/* API Credentials Section - per requirements */}
          <div data-test-id="dashboard" className="mb-8">
            <div
              data-test-id="api-credentials"
              className="bg-white rounded-lg shadow p-6 mb-6"
            >
              <h2 className="text-lg font-bold text-gray-900 mb-4">
                API Credentials
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">
                    API Key
                  </label>
                  <span
                    data-test-id="api-key"
                    className="font-mono text-sm bg-gray-100 px-3 py-2 rounded block break-all"
                  >
                    {merchant?.api_key || "N/A"}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">
                    API Secret
                  </label>
                  <span
                    data-test-id="api-secret"
                    className="font-mono text-sm bg-gray-100 px-3 py-2 rounded block break-all"
                  >
                    {merchant?.api_secret || "N/A"}
                  </span>
                </div>
              </div>
            </div>

            {/* Stats Section - per requirements */}
            <div
              data-test-id="stats-container"
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              <div className="bg-white rounded-lg shadow p-6 text-center">
                <div className="text-sm font-semibold text-gray-600 uppercase mb-2">
                  Total Transactions
                </div>
                <div
                  data-test-id="total-transactions"
                  className="text-4xl font-bold text-indigo-600"
                >
                  {totalTransactions}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6 text-center">
                <div className="text-sm font-semibold text-gray-600 uppercase mb-2">
                  Total Amount
                </div>
                <div
                  data-test-id="total-amount"
                  className="text-4xl font-bold text-indigo-600"
                >
                  ₹
                  {(totalAmount / 100).toLocaleString("en-IN", {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0,
                  })}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6 text-center">
                <div className="text-sm font-semibold text-gray-600 uppercase mb-2">
                  Success Rate
                </div>
                <div
                  data-test-id="success-rate"
                  className="text-4xl font-bold text-indigo-600"
                >
                  {successRate}%
                </div>
              </div>
            </div>
          </div>

          {/* Recent Orders */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Recent Orders</h2>
            </div>
            {loading ? (
              <p className="text-center py-8 text-gray-500">Loading...</p>
            ) : orders.length === 0 ? (
              <p className="text-center py-8 text-gray-500">
                No orders yet. Create one to get started!
              </p>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                      Order ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                      Created At
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                      Checkout
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {orders.slice(0, 10).map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900 font-mono">
                        {order.id}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        ₹{((order.amount || 0) / 100).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            order.status === "paid"
                              ? "bg-green-100 text-green-800"
                              : order.status === "created"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {new Date(order.created_at).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {order.status === "created" && (
                          <a
                            href={`http://localhost:3001/checkout?order_id=${order.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center px-3 py-1 bg-indigo-500 text-white text-xs font-semibold rounded hover:bg-indigo-600 transition-colors"
                          >
                            Pay →
                          </a>
                        )}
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
