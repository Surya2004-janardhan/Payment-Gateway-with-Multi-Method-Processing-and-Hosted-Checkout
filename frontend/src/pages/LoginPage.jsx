import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { testApi } from "../services/api";

function LoginPage({ onLogin }) {
  const navigate = useNavigate();
  const [apiKey, setApiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Store API key
      localStorage.setItem("apiKey", apiKey);

      // Verify API key by fetching test merchant
      const merchant = await testApi.getMerchant();

      if (merchant && merchant.id) {
        // Store merchant details (use same key as App.jsx expects)
        localStorage.setItem("merchantData", JSON.stringify(merchant));
        onLogin(merchant);
        navigate("/dashboard");
      } else {
        throw new Error("Invalid API key");
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.error?.description ||
        err.response?.data?.message ||
        "Invalid API key. Please try again.";
      setError(errorMsg);
      localStorage.removeItem("apiKey");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      data-testid="login-page"
      className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 px-4"
    >
      <div className="w-full max-w-md bg-white rounded-lg shadow-2xl p-10">
        <h1
          data-testid="login-title"
          className="text-3xl font-bold text-gray-900 text-center mb-2"
        >
          GPP
        </h1>
        <p className="text-center text-gray-600 text-sm mb-8">
          Payment Gateway Portal
        </p>

        {error && (
          <div
            data-testid="error-message"
            className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} data-testid="login-form">
          <div className="mb-6">
            <label
              htmlFor="apiKey"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              API Key
            </label>
            <input
              type="password"
              id="apiKey"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your API key"
              required
              data-testid="api-key-input"
              disabled={loading}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            data-testid="login-button"
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-2 rounded-lg hover:shadow-lg transform hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="text-center text-gray-600 text-xs mt-8">
          Demo API Key:{" "}
          <span className="font-mono text-gray-800">key_test_abc123</span>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
