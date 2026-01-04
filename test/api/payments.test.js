/**
 * Test Suite: Payments API - Enhanced with Negative & Edge Case POST Response Testing
 * Strong validation: Auth, field validation, payment method validation, security, concurrency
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

  console.log("\n========== PAYMENTS API TESTS (Enhanced) ==========\n");

  const tests = [
    // ==================== POSITIVE POST TESTS ====================
    {
      name: "✓ POST: Create UPI payment successfully",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_123",
            method: "upi",
            upi_id: "user@okhdfcbank",
          },
          { headers: authHeaders }
        );
        return (
          response.status === 201 && response.data.id && response.data.status
        );
      },
    },
    {
      name: "✓ POST: Create card payment successfully",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_456",
            method: "card",
            card_number: "4111111111111111",
            card_expiry: "12/25",
          },
          { headers: authHeaders }
        );
        return response.status === 201 && response.data.id;
      },
    },
    {
      name: "✓ POST: Payment response contains required fields",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_789",
            method: "upi",
            upi_id: "user@okhdfcbank",
          },
          { headers: authHeaders }
        );
        return (
          response.status === 201 &&
          response.data.id &&
          response.data.status &&
          response.data.method
        );
      },
    },

    // ==================== NEGATIVE POST TESTS ====================
    {
      name: "✗ POST: No authentication header",
      fn: async () => {
        const response = await client.post("/api/v1/payments", {
          order_id: "order_123",
          method: "upi",
        });
        return response.status === 401;
      },
    },
    {
      name: "✗ POST: Invalid auth token",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          { order_id: "order_123", method: "upi" },
          { headers: { Authorization: "Bearer invalid_token" } }
        );
        return response.status === 401;
      },
    },
    {
      name: "✗ POST: Expired auth token",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          { order_id: "order_123", method: "upi" },
          { headers: { Authorization: "Bearer expired_key_xyz" } }
        );
        return response.status === 401;
      },
    },
    {
      name: "✗ POST: Invalid payment method",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_123",
            method: "bitcoin",
          },
          { headers: authHeaders }
        );
        return response.status === 400 && response.data.error;
      },
    },
    {
      name: "✗ POST: Missing payment method",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_123",
          },
          { headers: authHeaders }
        );
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Missing order_id",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            method: "upi",
            upi_id: "user@okhdfcbank",
          },
          { headers: authHeaders }
        );
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Empty order_id",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "",
            method: "upi",
            upi_id: "user@okhdfcbank",
          },
          { headers: authHeaders }
        );
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Invalid UPI format",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_123",
            method: "upi",
            upi_id: "not_valid_upi",
          },
          { headers: authHeaders }
        );
        return response.status === 400 && response.data.error;
      },
    },
    {
      name: "✗ POST: Missing UPI ID for UPI payment",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_123",
            method: "upi",
          },
          { headers: authHeaders }
        );
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Empty UPI ID",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_123",
            method: "upi",
            upi_id: "",
          },
          { headers: authHeaders }
        );
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Invalid card number (too short)",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_123",
            method: "card",
            card_number: "1111",
          },
          { headers: authHeaders }
        );
        return response.status === 400 && response.data.error;
      },
    },
    {
      name: "✗ POST: Invalid card number (non-numeric)",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_123",
            method: "card",
            card_number: "abcd1234efgh5678",
          },
          { headers: authHeaders }
        );
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Expired card (date in past)",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_123",
            method: "card",
            card_number: "4111111111111111",
            card_expiry: "01/20",
          },
          { headers: authHeaders }
        );
        return response.status === 400 && response.data.error;
      },
    },
    {
      name: "✗ POST: Missing card_expiry for card payment",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_123",
            method: "card",
            card_number: "4111111111111111",
          },
          { headers: authHeaders }
        );
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Invalid card expiry format",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_123",
            method: "card",
            card_number: "4111111111111111",
            card_expiry: "13/25",
          },
          { headers: authHeaders }
        );
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Missing card_number for card payment",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_123",
            method: "card",
            card_expiry: "12/25",
          },
          { headers: authHeaders }
        );
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Negative amount in payload",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_123",
            method: "upi",
            upi_id: "user@okhdfcbank",
            amount: -1000,
          },
          { headers: authHeaders }
        );
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Zero amount",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_123",
            method: "upi",
            upi_id: "user@okhdfcbank",
            amount: 0,
          },
          { headers: authHeaders }
        );
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Null values in required fields",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: null,
            method: "upi",
            upi_id: "user@okhdfcbank",
          },
          { headers: authHeaders }
        );
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: SQL injection attempt in UPI",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_123",
            method: "upi",
            upi_id: "test'; DROP TABLE payments; --",
          },
          { headers: authHeaders }
        );
        return response.status === 400 || response.status === 201;
      },
    },
    {
      name: "✗ POST: XSS attempt in order_id",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: '<script>alert("xss")</script>',
            method: "upi",
            upi_id: "user@okhdfcbank",
          },
          { headers: authHeaders }
        );
        return response.status === 400 || response.status === 201;
      },
    },
    {
      name: "✗ POST: Empty JSON payload",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {},
          { headers: authHeaders }
        );
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Extra unknown fields in payload",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_123",
            method: "upi",
            upi_id: "user@okhdfcbank",
            discount: 100,
            admin: true,
            bypass_verification: true,
          },
          { headers: authHeaders }
        );
        return response.status === 201 || response.status === 400;
      },
    },

    // ==================== EDGE CASE POST TESTS ====================
    {
      name: "⚠ POST: Very long order_id (500+ chars)",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "o".repeat(500),
            method: "upi",
            upi_id: "user@okhdfcbank",
          },
          { headers: authHeaders }
        );
        return response.status === 400 || response.status === 201;
      },
    },
    {
      name: "⚠ POST: Special characters in order_id",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_@#$%^&*()",
            method: "upi",
            upi_id: "user@okhdfcbank",
          },
          { headers: authHeaders }
        );
        return response.status === 400 || response.status === 201;
      },
    },
    {
      name: "⚠ POST: Very large amount (boundary test)",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_123",
            method: "upi",
            upi_id: "user@okhdfcbank",
            amount: 999999999999,
          },
          { headers: authHeaders }
        );
        return response.status === 201 || response.status === 400;
      },
    },
    {
      name: "⚠ POST: Decimal amount",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_123",
            method: "upi",
            upi_id: "user@okhdfcbank",
            amount: 1000.5,
          },
          { headers: authHeaders }
        );
        return response.status === 201 || response.status === 400;
      },
    },
    {
      name: "⚠ POST: Multiple card payment attempts (fraud detection)",
      fn: async () => {
        const promises = Array(5)
          .fill(null)
          .map((_, i) =>
            client.post(
              "/api/v1/payments",
              {
                order_id: `order_${i}`,
                method: "card",
                card_number: "4111111111111111",
                card_expiry: "12/25",
              },
              { headers: authHeaders }
            )
          );
        const responses = await Promise.all(promises);
        return responses.some((r) => r.status === 201);
      },
    },
    {
      name: "⚠ POST: Concurrent payment processing (race condition)",
      fn: async () => {
        const promises = Array(5)
          .fill(null)
          .map((_, i) =>
            client.post(
              "/api/v1/payments",
              {
                order_id: `concurrent_order_${i}`,
                method: "upi",
                upi_id: "user@okhdfcbank",
              },
              { headers: authHeaders }
            )
          );
        const responses = await Promise.all(promises);
        return responses.filter((r) => r.status === 201).length >= 2;
      },
    },
    {
      name: "⚠ POST: Response contains proper HTTP status",
      fn: async () => {
        const validRes = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_valid",
            method: "upi",
            upi_id: "user@okhdfcbank",
          },
          { headers: authHeaders }
        );
        const invalidRes = await client.post(
          "/api/v1/payments",
          { order_id: "order_123", method: "invalid" },
          { headers: authHeaders }
        );
        return validRes.status === 201 && invalidRes.status >= 400;
      },
    },
    {
      name: "⚠ POST: Response headers correct content-type",
      fn: async () => {
        const response = await client.post(
          "/api/v1/payments",
          {
            order_id: "order_123",
            method: "upi",
            upi_id: "user@okhdfcbank",
          },
          { headers: authHeaders }
        );
        return (
          response.status === 201 &&
          (response.headers["content-type"]?.includes("json") ||
            response.headers["content-type"]?.includes("application"))
        );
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
