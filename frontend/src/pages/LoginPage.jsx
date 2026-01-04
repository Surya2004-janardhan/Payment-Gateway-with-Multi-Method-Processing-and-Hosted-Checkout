import React, { useState } from "react";
import axios from "axios";
import "./LoginPage.css";

function LoginPage({ onLogin }) {
  const [apiKey, setApiKey] = useState("");
  const [apiSecret, setApiSecret] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Get test merchant details
      const response = await axios.get(
        "http://localhost:8000/api/v1/test/merchant"
      );

      const merchant = response.data;

      // Validate credentials
      if (merchant.api_key === apiKey && merchant.seeded) {
        onLogin({
          id: merchant.id,
          email: merchant.email,
          api_key: apiKey,
          api_secret: apiSecret,
        });
      } else {
        setError("Invalid API credentials");
      }
    } catch (err) {
      setError("Failed to authenticate. Make sure the backend is running.");
      console.error("Login error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1 data-testid="login-title">Payment Gateway</h1>
          <p data-testid="login-subtitle">Merchant Dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="api-key" data-testid="api-key-label">
              API Key
            </label>
            <input
              id="api-key"
              data-testid="api-key-input"
              type="text"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your API key"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="api-secret" data-testid="api-secret-label">
              API Secret
            </label>
            <input
              id="api-secret"
              data-testid="api-secret-input"
              type="password"
              value={apiSecret}
              onChange={(e) => setApiSecret(e.target.value)}
              placeholder="Enter your API secret"
              required
            />
          </div>

          {error && (
            <div className="error-message" data-testid="login-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            data-testid="login-button"
            className="login-button"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="login-footer">
          <p data-testid="demo-credentials">Demo Credentials:</p>
          <p className="demo-key" data-testid="demo-api-key">
            API Key: test_key_550e8400e29b41d4a716446655440000
          </p>
          <p className="demo-secret" data-testid="demo-api-secret">
            API Secret: test_secret_550e8400e29b41d4a716446655440000
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
