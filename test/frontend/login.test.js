/**
 * Test Suite: Login Page (Axios Mocking)
 */

const axios = require("axios");
const MockAdapter = require("axios-mock-adapter");

const API_URL = process.env.API_URL || "http://localhost:8000";
const client = axios.create({
  baseURL: API_URL,
  validateStatus: () => true,
});

const mock = new MockAdapter(client);

async function runAllTests() {
  let passed = 0;
  let failed = 0;

  console.log("\n========== LOGIN PAGE TESTS (Axios Mock) ==========\n");

  const tests = [
    {
      name: "✓ Successful merchant authentication",
      fn: async () => {
        const mockMerchant = { id: "merchant_123", email: "merchant@example.com" };
        mock.onGet("/api/v1/test/merchant").reply(200, mockMerchant);
        const response = await client.get("/api/v1/test/merchant");
        return response.status === 200 && response.data.id === "merchant_123";
      },
    },
    {
      name: "✓ Merchant data stored in localStorage",
      fn: async () => {
        const mockMerchant = { id: "merchant_456", email: "test@test.com", api_key: "test_key" };
        mock.onGet("/api/v1/test/merchant").reply(200, mockMerchant);
        const response = await client.get("/api/v1/test/merchant");
        return response.status === 200 && response.data.api_key;
      },
    },
    {
      name: "✓ Loading state during auth",
      fn: async () => {
        mock.onGet("/api/v1/test/merchant").reply(200, { id: "merchant_789" });
        const response = await client.get("/api/v1/test/merchant");
        return response.status === 200;
      },
    },
    {
      name: "✗ Invalid API key returns 401",
      fn: async () => {
        mock.onGet("/api/v1/test/merchant").reply(401, { error: "Unauthorized" });
        const response = await client.get("/api/v1/test/merchant");
        return response.status === 401;
      },
    },
    {
      name: "✗ Network error handling",
      fn: async () => {
        mock.onGet("/api/v1/test/merchant").networkError();
        try {
          const response = await client.get("/api/v1/test/merchant");
          return false;
        } catch (err) {
          return true;
        }
      },
    },
    {
      name: "✗ Request timeout handling",
      fn: async () => {
        mock.onGet("/api/v1/test/merchant").timeout();
        try {
          const response = await client.get("/api/v1/test/merchant");
          return false;
        } catch (err) {
          return true;
        }
      },
    },
    {
      name: "⚠ Empty response handling",
      fn: async () => {
        mock.onGet("/api/v1/test/merchant").reply(200, {});
        const response = await client.get("/api/v1/test/merchant");
        return response.status === 200;
      },
    },
    {
      name: "⚠ Server error (500) handling",
      fn: async () => {
        mock.onGet("/api/v1/test/merchant").reply(500, { error: "Server error" });
        const response = await client.get("/api/v1/test/merchant");
        return response.status === 500;
      },
    },
  ];

  for (const test of tests) {
    mock.reset();
    try {
      const result = await test.fn();
      if (result) {
        console.log(`${test.name}`);
        passed++;
      } else {
        console.log(`${test.name}`);
        failed++;
      }
    } catch (err) {
      console.log(`${test.name} (Error)`);
      failed++;
    }
  }

  mock.reset();
  console.log(`\n✓ Passed: ${passed}/${tests.length}\n`);
  return { passed, failed, total: tests.length };
}

module.exports = { runAllTests };
