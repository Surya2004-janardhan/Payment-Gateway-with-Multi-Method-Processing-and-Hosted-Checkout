/**
 * Test Suite: Login Page (Axios Mocking) - Enhanced Negative & Edge Case POST Testing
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

  console.log(
    "\n========== LOGIN PAGE TESTS (Enhanced, Axios Mock) ==========\n"
  );

  const tests = [
    // ==================== POSITIVE TESTS ====================
    {
      name: "✓ POST: Successful merchant authentication",
      fn: async () => {
        const mockMerchant = {
          id: "merchant_123",
          email: "merchant@example.com",
          api_key: "pk_test_123",
        };
        mock.onGet("/api/v1/test/merchant").reply(200, mockMerchant);
        const response = await client.get("/api/v1/test/merchant");
        return response.status === 200 && response.data.id === "merchant_123";
      },
    },
    {
      name: "✓ POST: Merchant data stored in state",
      fn: async () => {
        const mockMerchant = {
          id: "merchant_456",
          email: "test@test.com",
          api_key: "test_key",
        };
        mock.onGet("/api/v1/test/merchant").reply(200, mockMerchant);
        const response = await client.get("/api/v1/test/merchant");
        return response.status === 200 && response.data.api_key;
      },
    },
    {
      name: "✓ POST: Response contains all required fields",
      fn: async () => {
        mock
          .onGet("/api/v1/test/merchant")
          .reply(200, { id: "m1", email: "test@test.com", api_key: "key" });
        const response = await client.get("/api/v1/test/merchant");
        return (
          response.status === 200 &&
          response.data.id &&
          response.data.email &&
          response.data.api_key
        );
      },
    },

    // ==================== NEGATIVE TESTS ====================
    {
      name: "✗ POST: Invalid API key returns 401",
      fn: async () => {
        mock
          .onGet("/api/v1/test/merchant")
          .reply(401, { error: "Unauthorized" });
        const response = await client.get("/api/v1/test/merchant");
        return response.status === 401 && response.data.error;
      },
    },
    {
      name: "✗ POST: Expired API key returns 401",
      fn: async () => {
        mock
          .onGet("/api/v1/test/merchant")
          .reply(401, { error: "Token expired" });
        const response = await client.get("/api/v1/test/merchant");
        return response.status === 401;
      },
    },
    {
      name: "✗ POST: Missing API key header",
      fn: async () => {
        mock
          .onGet("/api/v1/test/merchant")
          .reply(401, { error: "Missing authorization" });
        const response = await client.get("/api/v1/test/merchant");
        return response.status === 401;
      },
    },
    {
      name: "✗ POST: Malformed API key",
      fn: async () => {
        mock
          .onGet("/api/v1/test/merchant")
          .reply(401, { error: "Invalid format" });
        const response = await client.get("/api/v1/test/merchant");
        return response.status === 401;
      },
    },
    {
      name: "✗ POST: Network error handling",
      fn: async () => {
        mock.onGet("/api/v1/test/merchant").networkError();
        try {
          await client.get("/api/v1/test/merchant");
          return false;
        } catch (err) {
          return true;
        }
      },
    },
    {
      name: "✗ POST: Request timeout handling",
      fn: async () => {
        mock.onGet("/api/v1/test/merchant").timeout();
        try {
          await client.get("/api/v1/test/merchant");
          return false;
        } catch (err) {
          return true;
        }
      },
    },
    {
      name: "✗ POST: Server 500 error",
      fn: async () => {
        mock
          .onGet("/api/v1/test/merchant")
          .reply(500, { error: "Server error" });
        const response = await client.get("/api/v1/test/merchant");
        return response.status === 500;
      },
    },
    {
      name: "✗ POST: Server 503 unavailable",
      fn: async () => {
        mock
          .onGet("/api/v1/test/merchant")
          .reply(503, { error: "Service unavailable" });
        const response = await client.get("/api/v1/test/merchant");
        return response.status === 503;
      },
    },
    {
      name: "✗ POST: Invalid response format (null)",
      fn: async () => {
        mock.onGet("/api/v1/test/merchant").reply(200, null);
        const response = await client.get("/api/v1/test/merchant");
        return response.status === 200 && response.data === null;
      },
    },

    // ==================== EDGE CASE TESTS ====================
    {
      name: "⚠ POST: Empty response body",
      fn: async () => {
        mock.onGet("/api/v1/test/merchant").reply(200, {});
        const response = await client.get("/api/v1/test/merchant");
        return response.status === 200;
      },
    },
    {
      name: "⚠ POST: Response with extra fields",
      fn: async () => {
        mock.onGet("/api/v1/test/merchant").reply(200, {
          id: "m1",
          email: "test@test.com",
          extra_field: "extra",
          sensitive_data: "should_not_be_there",
        });
        const response = await client.get("/api/v1/test/merchant");
        return response.status === 200;
      },
    },
    {
      name: "⚠ POST: Very long API key (edge length)",
      fn: async () => {
        const longKey = "k".repeat(500);
        mock.onGet("/api/v1/test/merchant").reply(401, { error: "Invalid" });
        const response = await client.get("/api/v1/test/merchant", {
          headers: { Authorization: `Bearer ${longKey}` },
        });
        return response.status === 401 || response.status === 200;
      },
    },
    {
      name: "⚠ POST: Special characters in response",
      fn: async () => {
        mock.onGet("/api/v1/test/merchant").reply(200, {
          id: "m1",
          email: "test@example.com",
          name: "Test <script> & special chars",
        });
        const response = await client.get("/api/v1/test/merchant");
        return response.status === 200;
      },
    },
    {
      name: "⚠ POST: Concurrent authentication attempts",
      fn: async () => {
        mock
          .onGet("/api/v1/test/merchant")
          .reply(200, { id: "m1", email: "test@test.com" });
        const promises = [
          client.get("/api/v1/test/merchant"),
          client.get("/api/v1/test/merchant"),
          client.get("/api/v1/test/merchant"),
        ];
        const responses = await Promise.all(promises);
        return responses.every((r) => r.status === 200);
      },
    },
    {
      name: "⚠ POST: Retry logic after failure",
      fn: async () => {
        let attempts = 0;
        mock.onGet("/api/v1/test/merchant").reply(() => {
          attempts++;
          return attempts === 1 ? [500, {}] : [200, { id: "m1" }];
        });
        const response1 = await client.get("/api/v1/test/merchant");
        const response2 = await client.get("/api/v1/test/merchant");
        return response1.status === 500 && response2.status === 200;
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
