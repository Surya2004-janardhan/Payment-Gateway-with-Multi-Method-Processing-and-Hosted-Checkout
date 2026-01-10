import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import { paymentsApi } from "../services/api";

function TransactionsPage({ merchant, onLogout }) {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: "all" });

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const data = await paymentsApi.getPayments();
      setPayments(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching payments:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
  };

  const filteredPayments = payments.filter((payment) => {
    if (filters.status !== "all" && payment.status !== filters.status)
      return false;
    return true;
  });

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar
        merchant={merchant}
        onLogout={onLogout}
        currentPage="transactions"
      />

      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="flex justify-between items-center mb-8">
            <h1
              data-test-id="transactions-title"
              className="text-4xl font-bold text-gray-900"
            >
              Transactions
            </h1>
            <button
              onClick={fetchPayments}
              className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-all font-semibold text-sm"
            >
              ↻ Refresh
            </button>
          </div>

          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <div className="flex gap-2 mb-6 flex-wrap">
              {["all", "success", "failed", "processing"].map((status) => (
                <button
                  key={status}
                  onClick={() => handleFilterChange("status", status)}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                    filters.status === status
                      ? "bg-indigo-600 text-white shadow-lg"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                  data-test-id={`filter-${status}`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>

            {loading ? (
              <p className="text-center py-8 text-gray-500">Loading...</p>
            ) : filteredPayments.length === 0 ? (
              <p
                className="text-center py-8 text-gray-500"
                data-test-id="no-transactions-message"
              >
                No transactions found
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full" data-test-id="transactions-table">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Payment ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Order ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Method
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Created
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredPayments.map((payment) => (
                      <tr
                        key={payment.id}
                        className="hover:bg-gray-50"
                        data-test-id="transaction-row"
                        data-payment-id={payment.id}
                      >
                        <td
                          className="px-6 py-4 text-sm text-gray-900 font-mono"
                          data-test-id="payment-id"
                        >
                          {payment.id}
                        </td>
                        <td
                          className="px-6 py-4 text-sm text-gray-900 font-mono"
                          data-test-id="order-id"
                        >
                          {payment.order_id}
                        </td>
                        <td
                          className="px-6 py-4 text-sm text-gray-900"
                          data-test-id="amount"
                        >
                          ₹{((payment.amount || 0) / 100).toFixed(2)}
                        </td>
                        <td
                          className="px-6 py-4 text-sm text-gray-900"
                          data-test-id="method"
                        >
                          <span className="flex items-center gap-2">
                            {payment.method === "upi" ? (
                              <>
                                <span className="inline-block w-2 h-2 rounded-full bg-green-500"></span>
                                UPI
                                {payment.vpa && (
                                  <span className="text-gray-500 text-xs">
                                    ({payment.vpa})
                                  </span>
                                )}
                              </>
                            ) : (
                              <>
                                <span className="inline-block w-2 h-2 rounded-full bg-blue-500"></span>
                                Card
                                {payment.card_last4 && (
                                  <span className="text-gray-500 text-xs">
                                    ({payment.card_network} ****
                                    {payment.card_last4})
                                  </span>
                                )}
                              </>
                            )}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm" data-test-id="status">
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                              payment.status === "success"
                                ? "bg-green-100 text-green-800"
                                : payment.status === "processing"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {payment.status}
                          </span>
                        </td>
                        <td
                          className="px-6 py-4 text-sm text-gray-900"
                          data-test-id="created-at"
                        >
                          {new Date(payment.created_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default TransactionsPage;
