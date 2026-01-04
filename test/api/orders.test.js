/**
 * Test Suite: Orders API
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

  console.log("\n========== ORDERS API TESTS ==========\n");

  const tests = [
    {
      name: "✓ Create order with valid data",
      fn: async () => {
        const response = await client.post("/api/v1/orders", {
          amount: 5000,
          currency: "INR",
          description: "Test order",
          customer_name: "John",
          customer_email: "john@test.com",
        }, { headers: authHeaders });
        return response.status === 201 && response.data.id;
      },
    },
    {
      name: "✓ Order has correct structure",
      fn: async () => {
        const response = await client.post("/api/v1/orders", {
          amount: 1000,
          currency: "INR",
          customer_name: "Test",
          customer_email: "test@test.com",
        }, { headers: authHeaders });
        return response.status === 201 && response.data.id && response.data.amount;
      },
    },
    {
      name: "✓ Get order by ID (public)",
      fn: async () => {
        const createRes = await client.post("/api/v1/orders", {
          amount: 2000,
          currency: "INR",
          customer_name: "Test",
          customer_email: "test@test.com",
        }, { headers: authHeaders });
        if (createRes.status === 201 && createRes.data.id) {
          const getRes = await client.get(`/api/v1/orders/${createRes.data.id}/public`);
          return getRes.status === 200;
        }
        return false;
      },
    },
    {
      name: "✗ Create order without authentication",
      fn: async () => {
        const response = await client.post("/api/v1/orders", {
          amount: 1000,
          currency: "INR",
        });
        return response.status === 401;
      },
    },
    {
      name: "✗ Create order with invalid amount",
      fn: async () => {
        const response = await client.post("/api/v1/orders", {
          amount: -100,
          currency: "INR",
          customer_name: "Test",
          customer_email: "test@test.com",
        }, { headers: authHeaders });
        return response.status >= 400;
      },
    },
    {
      name: "✗ Create order missing required fields",
      fn: async () => {
        const response = await client.post("/api/v1/orders", {
          amount: 1000,
        }, { headers: authHeaders });
        return response.status >= 400;
      },
    },
    {
      name: "✗ Get non-existent order",
      fn: async () => {
        const response = await client.get("/api/v1/orders/invalid-id/public");
        return response.status === 404 || response.status === 400;
      },
    },
    {
      name: "✗ Get order with invalid ID format",
      fn: async () => {
        const response = await client.get("/api/v1/orders/!!!invalid!!!/public");
        return response.status >= 400;
      },
    },
    {
      name: "⚠ Order with maximum amount",
      fn: async () => {
        const response = await client.post("/api/v1/orders", {
          amount: 999999999,
          currency: "INR",
          customer_name: "Test",
          customer_email: "test@test.com",
        }, { headers: authHeaders });
        return response.status === 201 || response.status === 400;
      },
    },
    {
      name: "⚠ Order with special characters in name",
      fn: async () => {
        const response = await client.post("/api/v1/orders", {
          amount: 1000,
          currency: "INR",
          customer_name: "Test <script>alert('xss')</script>",
          customer_email: "test@test.com",
        }, { headers: authHeaders });
        return response.status === 201 || response.status === 400;
      },
    },
    {
      name: "⚠ Multiple concurrent order creation",
      fn: async () => {
        const promises = Array(3).fill(null).map(() =>
          client.post("/api/v1/orders", {
            amount: 1000,
            currency: "INR",
            customer_name: "Test",
            customer_email: "test@test.com",
          }, { headers: authHeaders })
        );
        const responses = await Promise.all(promises);
        return responses.every(r => r.status === 201);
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
      console.log(`${test.name} (Error)`);
      failed++;
    }
  }

  console.log(`\n✓ Passed: ${passed}/${tests.length}\n`);
  return { passed, failed, total: tests.length };
}

module.exports = { runAllTests };
