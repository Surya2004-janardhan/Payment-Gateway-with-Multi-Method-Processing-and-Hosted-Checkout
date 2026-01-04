import React, { useState } from 'react';
import axios from 'axios';

function LoginPage({ onLogin }) {
  const [apiKey, setApiKey] = useState('');
  const [apiSecret, setApiSecret] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.get('http://localhost:8000/api/v1/test/merchant');
      const merchant = response.data;

      if (merchant.api_key === apiKey && merchant.seeded) {
        onLogin({
          id: merchant.id,
          email: merchant.email,
          api_key: apiKey,
          api_secret: apiSecret,
        });
      } else {
        setError('Invalid API credentials');
      }
    } catch (err) {
      setError('Failed to authenticate. Make sure the backend is running.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 px-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-2xl p-10">
        <div className="text-center mb-8">
          <h1 data-testid="login-title" className="text-3xl font-bold text-indigo-600 mb-2">Payment Gateway</h1>
          <p data-testid="login-subtitle" className="text-gray-600 text-sm">Merchant Dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="api-key" data-testid="api-key-label" className="block text-sm font-semibold text-gray-700 mb-2">API Key</label>
            <input
              id="api-key"
              data-testid="api-key-input"
              type="text"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your API key"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div>
            <label htmlFor="api-secret" data-testid="api-secret-label" className="block text-sm font-semibold text-gray-700 mb-2">API Secret</label>
            <input
              id="api-secret"
              data-testid="api-secret-input"
              type="password"
              value={apiSecret}
              onChange={(e) => setApiSecret(e.target.value)}
              placeholder="Enter your API secret"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          {error && <div data-testid="login-error" className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>}

          <button
            type="submit"
            disabled={loading}
            data-testid="login-button"
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-2 rounded-lg hover:shadow-lg transform hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-gray-200">
          <p data-testid="demo-credentials" className="text-xs text-gray-600 text-center mb-2 font-semibold">Demo Credentials:</p>
          <p data-testid="demo-api-key" className="text-xs text-gray-600 text-center font-mono break-all">API Key: test_key_550e8400e29b41d4a716446655440000</p>
          <p data-testid="demo-api-secret" className="text-xs text-gray-600 text-center font-mono break-all">API Secret: test_secret_550e8400e29b41d4a716446655440000</p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
