import React, { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import TransactionsPage from "./pages/TransactionsPage";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [merchantData, setMerchantData] = useState(null);

  const handleLogin = (data) => {
    setIsAuthenticated(true);
    setMerchantData(data);
    localStorage.setItem("merchantData", JSON.stringify(data));
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setMerchantData(null);
    localStorage.removeItem("merchantData");
  };

  // Check if user was previously logged in
  React.useEffect(() => {
    const stored = localStorage.getItem("merchantData");
    if (stored) {
      setIsAuthenticated(true);
      setMerchantData(JSON.parse(stored));
    }
  }, []);

  return (
    <div className="app">
      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <LoginPage onLogin={handleLogin} />
            )
          }
        />
        <Route
          path="/dashboard"
          element={
            isAuthenticated ? (
              <HomePage merchant={merchantData} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route
          path="/transactions"
          element={
            isAuthenticated ? (
              <TransactionsPage
                merchant={merchantData}
                onLogout={handleLogout}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </div>
  );
}

export default App;
