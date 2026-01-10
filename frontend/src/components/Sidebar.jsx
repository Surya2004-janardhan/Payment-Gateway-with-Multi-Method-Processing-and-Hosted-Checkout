import React from "react";
import { useNavigate } from "react-router-dom";

function Sidebar({ merchant, onLogout, currentPage }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate("/login");
  };

  const navItems = [
    { id: "home", label: "Dashboard", icon: "" },
    { id: "transactions", label: "Transactions", icon: "" },
    { id: "settings", label: "Settings", icon: "" },
  ];

  return (
    <div className="w-64 bg-white shadow-lg border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h1
          data-testid="sidebar-title"
          className="text-2xl font-bold text-indigo-600"
        >
          GPP
        </h1>
        <p data-testid="merchant-email" className="text-sm text-gray-600 mt-2">
          {merchant?.email}
        </p>
      </div>

      <nav className="flex-1 p-6">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() =>
              navigate(item.id === "home" ? "/dashboard" : `/${item.id}`)
            }
            data-testid={`nav-link-${item.id}`}
            className={`w-full text-left px-4 py-3 rounded-lg mb-3 font-semibold transition-all flex items-center gap-3 ${
              currentPage === item.id
                ? "bg-indigo-600 text-white border-l-4 border-indigo-700"
                : "text-gray-700 hover:bg-gray-50 border-l-4 border-transparent"
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-6 border-t border-gray-200">
        <button
          onClick={handleLogout}
          data-testid="logout-button"
          className="w-full px-4 py-2 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition-colors"
        >
          Logout
        </button>
      </div>
    </div>
  );
}

export default Sidebar;
