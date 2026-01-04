import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";

function TransactionsPage({ merchant, onLogout }) {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [filters, setFilters] = useState({ status: "all", dateRange: "all" });

  const mockTransactions = [
    {
      id: "txn_001",
      orderId: "order_001",
      amount: 5000,
      currency: "INR",
      status: "captured",
      method: "card",
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
  ];

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
  };

  const filteredTransactions = mockTransactions.filter((txn) => {
    if (filters.status !== "all" && txn.status !== filters.status) return false;
    return true;
  });

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar merchant={merchant} onLogout={onLogout} currentPage="transactions" />

      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <h1 data-testid="transactions-title" className="text-4xl font-bold text-gray-900 mb-8">Transactions</h1>

          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <div className="flex gap-2 mb-6 flex-wrap">
              {["all", "captured", "failed", "pending"].map((status) => (
                <button
                  key={status}
                  onClick={() => handleFilterChange("status", status)}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                    filters.status === status
                      ? "bg-indigo-600 text-white shadow-lg"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                  data-testid={`filter-${status}`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>

            {filteredTransactions.length === 0 ? (
              <p className="text-center py-8 text-gray-500" data-testid="no-transactions-message">No transactions found</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full" data-testid="transactions-table">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider" data-testid="table-header-txn-id">Transaction ID</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider" data-testid="table-header-order-id">Order ID</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider" data-testid="table-header-amount">Amount</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider" data-testid="table-header-status">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider" data-testid="table-header-method">Method</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider" data-testid="table-header-date">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredTransactions.map((txn) => (
                      <tr key={txn.id} className="hover:bg-gray-50" data-testid={`transaction-row-${txn.id}`}>
                        <td className="px-6 py-4 text-sm text-gray-900" data-testid={`txn-id-${txn.id}`}>{txn.id}</td>
                        <td className="px-6 py-4 text-sm text-gray-900" data-testid={`txn-order-id-${txn.id}`}>{txn.orderId}</td>
                        <td className="px-6 py-4 text-sm text-gray-900" data-testid={`txn-amount-${txn.id}`}>?{txn.amount}</td>
                        <td className="px-6 py-4 text-sm" data-testid={`txn-status-${txn.id}`}>
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            txn.status === "captured" ? "bg-green-100 text-green-800" :
                            txn.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                            "bg-red-100 text-red-800"
                          }`}>
                            {txn.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900" data-testid={`txn-method-${txn.id}`}>{txn.method}</td>
                        <td className="px-6 py-4 text-sm text-gray-900" data-testid={`txn-date-${txn.id}`}>
                          {txn.createdAt.toLocaleDateString()}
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
