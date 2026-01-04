/**
 * Test Suite: Merchant Authentication API
 * Endpoint: GET /api/v1/test/merchant
 */

const axios = require("axios");

const API_URL = process.env.API_URL || "http://localhost:8000";
const client = axios.create({
  baseURL: API_URL,
  validateStatus: () => true,
});

const authHeaders = {
  Authorization: "Bearer pk_test_123456789",
};

async function runAllTests() {
  let passed = 0;
  let failed = 0;

  console.log("\n========== MERCHANT AUTH TESTS ==========\n");

  const tests = [
    {
      name: "✓ Get merchant with valid API key",
      fn: async () => {
        const response = await client.get("/api/v1/test/merchant", {
          headers: authHeaders,
        });
        return response.status === 200 && response.data.id;
      },
    },
    {
      name: "✓ Merchant response has required fields",
      fn: async () => {
        const response = await client.get("/api/v1/test/merchant", {
          headers: authHeaders,
        });
        return (
          response.status === 200 && response.data.id && response.data.email
        );
      },
    },
    {
      name: "✗ Missing authentication header",
      fn: async () => {
        const response = await client.get("/api/v1/test/merchant");
        return response.status === 401;
      },
    },
    {
      name: "✗ Invalid authentication header",
      fn: async () => {
        const response = await client.get("/api/v1/test/merchant", {
          headers: { Authorization: "Bearer invalid_key" },
        });
        return response.status === 401;
      },
    },
    {
      name: "⚠ Concurrent requests handling",
      fn: async () => {
        const promises = [
          client.get("/api/v1/test/merchant", { headers: authHeaders }),
          client.get("/api/v1/test/merchant", { headers: authHeaders }),
          client.get("/api/v1/test/merchant", { headers: authHeaders }),
        ];
        const responses = await Promise.all(promises);
        return responses.every((r) => r.status === 200);
      },
    },
    {
      name: "⚠ Rate limiting edge case",
      fn: async () => {
        let rateLimited = false;
        for (let i = 0; i < 10; i++) {
          const response = await client.get("/api/v1/test/merchant", {
            headers: authHeaders,
          });
          if (response.status === 429) {
            rateLimited = true;
            break;
          }
        }
        return !rateLimited; // Pass if no rate limiting
      },
    },
  ];

  for (const test of tests) {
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
      console.log(`${test.name} (Error: ${err.message})`);
      failed++;
    }
  }

  console.log(`\n✓ Passed: ${passed}/${tests.length}\n`);
  return { passed, failed, total: tests.length };
}

module.exports = { runAllTests };
