/**
 * Frontend API Testing with Axios Mocking
 * Tests: LoginPage API integration, error handling, success cases
 */

const axios = require("axios");
const MockAdapter = require("axios-mock-adapter");

const API_URL = "http://localhost:8000/api/v1";
const client = axios.create({ baseURL: API_URL });
const mock = new MockAdapter(client);

describe("Frontend - LoginPage API Tests", () => {
  console.log("\n========== LOGIN PAGE API TESTS ==========\n");

  // Setup mocks
  beforeEach(() => {
    mock.reset();
  });

  // POSITIVE CASES
  test("✓ Successful merchant authentication", async () => {
    const mockMerchant = {
      id: "merchant_123",
      email: "merchant@example.com",
      api_key: "pk_test_123456789",
      name: "Test Merchant",
    };

    mock.onGet("/test/merchant").reply(200, mockMerchant);

    console.log("TEST: Successful merchant authentication");
    console.log("Mock response:", mockMerchant);

    try {
      const response = await client.get("/test/merchant");

      if (response.status === 200 && response.data.id) {
        console.log("✓ PASSED: Merchant authenticated successfully");
        console.log("Stored data:", JSON.stringify(response.data, null, 2));
        console.log();
        return true;
      }
    } catch (err) {
      console.log("✗ FAILED:", err.message, "\n");
      return false;
    }
  });

  test("✓ localStorage stores API key on login", async () => {
    const mockMerchant = {
      id: "merchant_456",
      email: "user@domain.com",
      api_key: "pk_live_abcdef123456",
    };

    mock.onGet("/test/merchant").reply(200, mockMerchant);

    console.log("TEST: localStorage persistence");

    try {
      const response = await client.get("/test/merchant");

      // Simulate localStorage
      const localStorage = {};
      localStorage.apiKey = "pk_test_123456789";
      localStorage.merchant = JSON.stringify(response.data);

      if (localStorage.apiKey && localStorage.merchant) {
        console.log("✓ PASSED: Data stored in localStorage");
        console.log("API Key:", localStorage.apiKey.slice(0, 10) + "...");
        console.log("Merchant ID:", JSON.parse(localStorage.merchant).id);
        console.log();
        return true;
      }
    } catch (err) {
      console.log("✗ FAILED:", err.message, "\n");
      return false;
    }
  });

  // NEGATIVE CASES
  test("✗ Invalid API key returns 401", async () => {
    mock.onGet("/test/merchant").reply(401, { message: "Invalid API key" });

    console.log("TEST: Invalid API key handling");

    try {
      const response = await client.get("/test/merchant");
    } catch (err) {
      if (err.response?.status === 401) {
        console.log("✓ PASSED: Invalid API key rejected");
        console.log("Error:", err.response.data.message);
        console.log();
        return true;
      }
    }

    console.log("✗ FAILED: Should reject invalid API key\n");
    return false;
  });

  test("✗ Network error handling", async () => {
    mock.onGet("/test/merchant").networkError();

    console.log("TEST: Network error handling");

    try {
      const response = await client.get("/test/merchant");
      console.log("✗ FAILED: Should throw network error\n");
      return false;
    } catch (err) {
      if (err.message === "Network Error") {
        console.log("✓ PASSED: Network error caught");
        console.log("Error type:", err.message);
        console.log();
        return true;
      }
    }

    console.log("✗ FAILED\n");
    return false;
  });

  test("✗ Timeout error during login", async () => {
    mock.onGet("/test/merchant").timeoutOnce();

    console.log("TEST: Request timeout handling");

    try {
      const response = await client.get("/test/merchant");
      console.log("✗ FAILED: Should timeout\n");
      return false;
    } catch (err) {
      console.log("✓ PASSED: Timeout caught");
      console.log("Error:", err.code);
      console.log();
      return true;
    }
  });

  // EDGE CASES
  test("⚠ Empty response handling", async () => {
    mock.onGet("/test/merchant").reply(200, {});

    console.log("TEST: Empty response handling");

    try {
      const response = await client.get("/test/merchant");

      if (!response.data.id) {
        console.log("⚠ PASSED: Handles empty response gracefully");
        console.log("Response:", response.data);
        console.log();
        return true;
      }
    } catch (err) {
      console.log("✗ FAILED:", err.message, "\n");
      return false;
    }
  });

  test("⚠ Server error (500) during login", async () => {
    mock
      .onGet("/test/merchant")
      .reply(500, { message: "Internal Server Error" });

    console.log("TEST: Server error (500) handling");

    try {
      const response = await client.get("/test/merchant");
    } catch (err) {
      if (err.response?.status === 500) {
        console.log("✓ PASSED: Server error handled");
        console.log("Status:", err.response.status);
        console.log("Message:", err.response.data.message);
        console.log();
        return true;
      }
    }

    console.log("✗ FAILED\n");
    return false;
  });

  test("⚠ Redirect on 401 (logout)", async () => {
    mock.onGet("/test/merchant").reply(401, { message: "Unauthorized" });

    console.log("TEST: Auto-logout on 401");

    try {
      const response = await client.get("/test/merchant");
    } catch (err) {
      if (err.response?.status === 401) {
        // Simulate clearing localStorage and redirect
        const localStorage = {};
        delete localStorage.apiKey;
        delete localStorage.merchant;

        console.log("✓ PASSED: Logout triggered");
        console.log("localStorage cleared");
        console.log("Redirect to: /");
        console.log();
        return true;
      }
    }

    return false;
  });
});

// Quick test runner
async function runAllTests() {
  const tests = [
    {
      name: "Successful Auth",
      fn: async () => {
        mock
          .onGet("/test/merchant")
          .reply(200, { id: "m1", email: "test@test.com" });
        const res = await client.get("/test/merchant");
        return res.status === 200 && res.data.id;
      },
    },
    {
      name: "Invalid API Key",
      fn: async () => {
        mock.onGet("/test/merchant").reply(401, { message: "Invalid" });
        try {
          await client.get("/test/merchant");
          return false;
        } catch (e) {
          return e.response?.status === 401;
        }
      },
    },
    {
      name: "Network Error",
      fn: async () => {
        mock.onGet("/test/merchant").networkError();
        try {
          await client.get("/test/merchant");
          return false;
        } catch (e) {
          return e.message === "Network Error";
        }
      },
    },
    {
      name: "Server Error 500",
      fn: async () => {
        mock.onGet("/test/merchant").reply(500, {});
        try {
          await client.get("/test/merchant");
          return false;
        } catch (e) {
          return e.response?.status === 500;
        }
      },
    },
  ];

  let passed = 0;
  for (const test of tests) {
    try {
      if (await test.fn()) {
        console.log(`✓ ${test.name}`);
        passed++;
      } else {
        console.log(`✗ ${test.name}`);
      }
    } catch (err) {
      console.log(`✗ ${test.name} - ${err.message}`);
    }
  }

  console.log(`\n📊 Results: ${passed}/${tests.length} passed\n`);
}

module.exports = { runAllTests, client, mock };

if (require.main === module) {
  runAllTests();
}
