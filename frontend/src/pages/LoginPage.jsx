import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authApi } from "../services/api";

function LoginPage({ onLogin }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Login with email
      const merchant = await authApi.login(email, password);

      if (merchant && merchant.id) {
        // Store API credentials for future API calls
        localStorage.setItem("apiKey", merchant.api_key);
        localStorage.setItem("apiSecret", merchant.api_secret);
        localStorage.setItem("merchantData", JSON.stringify(merchant));
        onLogin(merchant);
        navigate("/dashboard");
      } else {
        throw new Error("Invalid credentials");
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.error?.description ||
        err.response?.data?.message ||
        "Invalid email. Please try again.";
      setError(errorMsg);
      localStorage.removeItem("apiKey");
      localStorage.removeItem("apiSecret");
      localStorage.removeItem("merchantData");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      data-test-id="login-page"
      className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 px-4"
    >
      <div className="w-full max-w-md bg-white rounded-lg shadow-2xl p-10">
        <h1
          data-test-id="login-title"
          className="text-3xl font-bold text-gray-900 text-center mb-2"
        >
          Payment Gateway
        </h1>
        <p className="text-center text-gray-600 text-sm mb-8">
          Merchant Dashboard
        </p>

        {error && (
          <div
            data-test-id="error-message"
            className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} data-test-id="login-form">
          <div className="mb-4">
            <label
              htmlFor="email"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Email
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              data-test-id="email-input"
              disabled={loading}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
          </div>

          <div className="mb-6">
            <label
              htmlFor="password"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              data-test-id="password-input"
              disabled={loading}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            data-test-id="login-button"
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-2 rounded-lg hover:shadow-lg transform hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="text-center text-gray-600 text-xs mt-8">
          Demo Email:{" "}
          <span className="font-mono text-gray-800">test@example.com</span>
          <br />
          Password: <span className="font-mono text-gray-800">any</span>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
