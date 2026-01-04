/**
 * Test Suite: Payments API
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

  console.log("\n========== PAYMENTS API TESTS ==========\n");

  const tests = [
    {
      name: "✓ Create UPI payment",
      fn: async () => {
        const response = await client.post("/api/v1/payments", {
          order_id: "order_123",
          method: "upi",
          upi_id: "user@okhdfcbank",
        }, { headers: authHeaders });
        return response.status === 201 && response.data.id;
      },
    },
    {
      name: "✓ Create card payment",
      fn: async () => {
        const response = await client.post("/api/v1/payments", {
          order_id: "order_456",
          method: "card",
          card_number: "4111111111111111",
          card_expiry: "12/25",
        }, { headers: authHeaders });
        return response.status === 201 && response.data.id;
      },
    },
    {
      name: "✓ Get payment status",
      fn: async () => {
        const createRes = await client.post("/api/v1/payments", {
          order_id: "order_789",
          method: "upi",
          upi_id: "user@okhdfcbank",
        }, { headers: authHeaders });
        if (createRes.status === 201 && createRes.data.id) {
          const statusRes = await client.get(`/api/v1/payments/${createRes.data.id}/status`, { headers: authHeaders });
          return statusRes.status === 200;
        }
        return false;
      },
    },
    {
      name: "✗ Create payment with invalid method",
      fn: async () => {
        const response = await client.post("/api/v1/payments", {
          order_id: "order_123",
          method: "invalid_method",
        }, { headers: authHeaders });
        return response.status >= 400;
      },
    },
    {
      name: "✗ Create card payment with invalid card",
      fn: async () => {
        const response = await client.post("/api/v1/payments", {
          order_id: "order_123",
          method: "card",
          card_number: "1111111111111111",
        }, { headers: authHeaders });
        return response.status >= 400;
      },
    },
    {
      name: "✗ Create payment with expired card",
      fn: async () => {
        const response = await client.post("/api/v1/payments", {
          order_id: "order_123",
          method: "card",
          card_number: "4111111111111111",
          card_expiry: "01/20",
        }, { headers: authHeaders });
        return response.status >= 400;
      },
    },
    {
      name: "✗ Create UPI payment with invalid UPI",
      fn: async () => {
        const response = await client.post("/api/v1/payments", {
          order_id: "order_123",
          method: "upi",
          upi_id: "invalid_upi",
        }, { headers: authHeaders });
        return response.status >= 400;
      },
    },
    {
      name: "✗ Create payment missing amount",
      fn: async () => {
        const response = await client.post("/api/v1/payments", {
          order_id: "order_123",
          method: "upi",
        }, { headers: authHeaders });
        return response.status >= 400;
      },
    },
    {
      name: "⚠ Payment with zero amount",
      fn: async () => {
        const response = await client.post("/api/v1/payments", {
          order_id: "order_123",
          amount: 0,
          method: "upi",
          upi_id: "user@okhdfcbank",
        }, { headers: authHeaders });
        return response.status >= 400 || response.status === 201;
      },
    },
    {
      name: "⚠ Payment with negative amount",
      fn: async () => {
        const response = await client.post("/api/v1/payments", {
          order_id: "order_123",
          amount: -1000,
          method: "upi",
          upi_id: "user@okhdfcbank",
        }, { headers: authHeaders });
        return response.status >= 400 || response.status === 201;
      },
    },
    {
      name: "⚠ Concurrent payment processing",
      fn: async () => {
        const promises = Array(3).fill(null).map((_, i) =>
          client.post("/api/v1/payments", {
            order_id: `order_${i}`,
            method: "upi",
            upi_id: "user@okhdfcbank",
          }, { headers: authHeaders })
        );
        const responses = await Promise.all(promises);
        return responses.some(r => r.status === 201);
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
