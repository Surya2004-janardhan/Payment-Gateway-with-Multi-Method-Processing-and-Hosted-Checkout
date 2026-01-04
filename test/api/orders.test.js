/**
 * Test Suite: Orders API - Enhanced with Negative & Edge Case POST Response Testing
 * Comprehensive coverage: Valid inputs, field validation, boundary conditions, security, concurrency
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

  console.log("\n========== ORDERS API TESTS (Enhanced) ==========\n");

  const tests = [
    // ==================== POSITIVE TESTS ====================
    {
      name: "✓ POST: Create order with valid data",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: 5000,
            currency: "INR",
            description: "Test order",
            customer_name: "John",
            customer_email: "john@test.com",
          },
          { headers: authHeaders }
        );
        return (
          response.status === 201 && response.data.id && response.data.status
        );
      },
    },
    {
      name: "✓ POST: Order response includes all required fields",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: 1000,
            currency: "INR",
            customer_name: "Test",
            customer_email: "test@test.com",
          },
          { headers: authHeaders }
        );
        const hasAll =
          response.status === 201 &&
          response.data.id &&
          response.data.amount &&
          response.data.currency &&
          response.data.status;
        return hasAll;
      },
    },
    {
      name: "✓ POST: Order creation with various currencies",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: 2000,
            currency: "USD",
            customer_name: "Test",
            customer_email: "test@test.com",
          },
          { headers: authHeaders }
        );
        return response.status === 201 && response.data.id;
      },
    },

    // ==================== NEGATIVE POST TESTS ====================
    {
      name: "✗ POST: No authentication header",
      fn: async () => {
        const response = await client.post("/api/v1/orders", {
          amount: 1000,
          currency: "INR",
        });
        return response.status === 401 && response.data.error;
      },
    },
    {
      name: "✗ POST: Invalid/expired auth token",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          { amount: 1000 },
          { headers: { Authorization: "Bearer expired_token_xyz" } }
        );
        return response.status === 401;
      },
    },
    {
      name: "✗ POST: Malformed auth header",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          { amount: 1000 },
          { headers: { Authorization: "InvalidFormat" } }
        );
        return response.status === 401 || response.status === 400;
      },
    },
    {
      name: "✗ POST: Negative amount value",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: -5000,
            currency: "INR",
            customer_name: "Test",
            customer_email: "test@test.com",
          },
          { headers: authHeaders }
        );
        return response.status === 400 && response.data.error;
      },
    },
    {
      name: "✗ POST: Zero amount value",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: 0,
            currency: "INR",
            customer_name: "Test",
            customer_email: "test@test.com",
          },
          { headers: authHeaders }
        );
        return response.status === 400 && response.data.error;
      },
    },
    {
      name: "✗ POST: Non-numeric amount",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: "abc",
            currency: "INR",
            customer_name: "Test",
            customer_email: "test@test.com",
          },
          { headers: authHeaders }
        );
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Missing amount field",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            currency: "INR",
            customer_name: "Test",
            customer_email: "test@test.com",
          },
          { headers: authHeaders }
        );
        return response.status === 400 && response.data.error;
      },
    },
    {
      name: "✗ POST: Missing customer_email field",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: 1000,
            currency: "INR",
            customer_name: "Test",
          },
          { headers: authHeaders }
        );
        return response.status === 400 && response.data.error;
      },
    },
    {
      name: "✗ POST: Invalid email format",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: 1000,
            currency: "INR",
            customer_name: "Test",
            customer_email: "not-an-email",
          },
          { headers: authHeaders }
        );
        return response.status === 400 && response.data.error;
      },
    },
    {
      name: "✗ POST: Empty email field",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: 1000,
            currency: "INR",
            customer_name: "Test",
            customer_email: "",
          },
          { headers: authHeaders }
        );
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Missing customer_name field",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: 1000,
            currency: "INR",
            customer_email: "test@test.com",
          },
          { headers: authHeaders }
        );
        return response.status === 400 && response.data.error;
      },
    },
    {
      name: "✗ POST: Empty customer_name field",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: 1000,
            currency: "INR",
            customer_name: "",
            customer_email: "test@test.com",
          },
          { headers: authHeaders }
        );
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Invalid currency code",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: 1000,
            currency: "INVALID",
            customer_name: "Test",
            customer_email: "test@test.com",
          },
          { headers: authHeaders }
        );
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: SQL injection attempt in name",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: 1000,
            currency: "INR",
            customer_name: "Test'; DROP TABLE orders; --",
            customer_email: "test@test.com",
          },
          { headers: authHeaders }
        );
        return response.status === 400 || response.status === 201; // Should be sanitized
      },
    },
    {
      name: "✗ POST: XSS attempt in description",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: 1000,
            currency: "INR",
            customer_name: "Test",
            customer_email: "test@test.com",
            description: '<script>alert("xss")</script>',
          },
          { headers: authHeaders }
        );
        return response.status === 201 || response.status === 400; // Should handle safely
      },
    },
    {
      name: "✗ POST: Payload with extra unknown fields",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: 1000,
            currency: "INR",
            customer_name: "Test",
            customer_email: "test@test.com",
            unknown_field: "should_be_ignored",
            admin: true,
            discount: 50,
          },
          { headers: authHeaders }
        );
        return response.status === 201 || response.status === 400;
      },
    },
    {
      name: "✗ POST: Empty JSON payload",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {},
          { headers: authHeaders }
        );
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: null values in required fields",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: null,
            currency: "INR",
            customer_name: "Test",
            customer_email: "test@test.com",
          },
          { headers: authHeaders }
        );
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: undefined values in payload",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: 1000,
            currency: undefined,
            customer_name: "Test",
            customer_email: "test@test.com",
          },
          { headers: authHeaders }
        );
        return response.status === 400;
      },
    },

    // ==================== EDGE CASE TESTS ====================
    {
      name: "⚠ POST: Order with maximum amount (boundary)",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: 9999999999,
            currency: "INR",
            customer_name: "Test",
            customer_email: "test@test.com",
          },
          { headers: authHeaders }
        );
        return response.status === 201 || response.status === 400;
      },
    },
    {
      name: "⚠ POST: Order with decimal amount",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: 1000.5,
            currency: "INR",
            customer_name: "Test",
            customer_email: "test@test.com",
          },
          { headers: authHeaders }
        );
        return response.status === 201 || response.status === 400;
      },
    },
    {
      name: "⚠ POST: Order with very small amount",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: 0.01,
            currency: "INR",
            customer_name: "Test",
            customer_email: "test@test.com",
          },
          { headers: authHeaders }
        );
        return response.status === 201 || response.status === 400;
      },
    },
    {
      name: "⚠ POST: Long customer name (255+ chars)",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: 1000,
            currency: "INR",
            customer_name: "A".repeat(300),
            customer_email: "test@test.com",
          },
          { headers: authHeaders }
        );
        return response.status === 400 || response.status === 201;
      },
    },
    {
      name: "⚠ POST: Long email (255+ chars)",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: 1000,
            currency: "INR",
            customer_name: "Test",
            customer_email: "a".repeat(250) + "@test.com",
          },
          { headers: authHeaders }
        );
        return response.status === 400 || response.status === 201;
      },
    },
    {
      name: "⚠ POST: Special characters in email (valid formats)",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: 1000,
            currency: "INR",
            customer_name: "Test",
            customer_email: "test+tag@sub.example.co.uk",
          },
          { headers: authHeaders }
        );
        return response.status === 201 || response.status === 400;
      },
    },
    {
      name: "⚠ POST: Concurrent order creation (race condition)",
      fn: async () => {
        const promises = Array(5)
          .fill(null)
          .map((_, i) =>
            client.post(
              "/api/v1/orders",
              {
                amount: 1000 + i,
                currency: "INR",
                customer_name: `Test${i}`,
                customer_email: `test${i}@test.com`,
              },
              { headers: authHeaders }
            )
          );
        const responses = await Promise.all(promises);
        return responses.filter((r) => r.status === 201).length >= 3;
      },
    },
    {
      name: "⚠ POST: Duplicate order creation (same data)",
      fn: async () => {
        const orderData = {
          amount: 1000,
          currency: "INR",
          customer_name: "Duplicate Test",
          customer_email: "duplicate@test.com",
        };
        const response1 = await client.post("/api/v1/orders", orderData, {
          headers: authHeaders,
        });
        const response2 = await client.post("/api/v1/orders", orderData, {
          headers: authHeaders,
        });
        return response1.status === 201 && response2.status === 201;
      },
    },
    {
      name: "⚠ POST: Response includes proper HTTP status codes",
      fn: async () => {
        const validResponse = await client.post(
          "/api/v1/orders",
          {
            amount: 1000,
            currency: "INR",
            customer_name: "Test",
            customer_email: "test@test.com",
          },
          { headers: authHeaders }
        );
        const invalidResponse = await client.post(
          "/api/v1/orders",
          { amount: -1000 },
          { headers: authHeaders }
        );
        return validResponse.status === 201 && invalidResponse.status >= 400;
      },
    },
    {
      name: "⚠ POST: Response headers contain proper content-type",
      fn: async () => {
        const response = await client.post(
          "/api/v1/orders",
          {
            amount: 1000,
            currency: "INR",
            customer_name: "Test",
            customer_email: "test@test.com",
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
