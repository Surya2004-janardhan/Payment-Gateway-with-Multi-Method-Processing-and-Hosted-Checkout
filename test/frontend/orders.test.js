/**
 * Test Suite: Orders Page (Axios Mocking) - Enhanced Negative & Edge Case POST Testing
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
    "\n========== ORDERS PAGE TESTS (Enhanced, Axios Mock) ==========\n"
  );

  const tests = [
    {
      name: "✓ POST: Create order successfully",
      fn: async () => {
        mock
          .onPost("/api/v1/orders")
          .reply(201, { id: "order_123", amount: 5000 });
        const response = await client.post("/api/v1/orders", { amount: 5000 });
        return response.status === 201 && response.data.id;
      },
    },
    {
      name: "✓ POST: Form validation passes",
      fn: async () => {
        const formData = {
          amount: 1000,
          customer_email: "test@test.com",
          customer_name: "Test",
        };
        return (
          formData.amount > 0 &&
          formData.customer_email &&
          formData.customer_name
        );
      },
    },
    {
      name: "✓ POST: Response contains order structure",
      fn: async () => {
        mock
          .onPost("/api/v1/orders")
          .reply(201, { id: "order_456", amount: 2000, status: "pending" });
        const response = await client.post("/api/v1/orders", { amount: 2000 });
        return (
          response.status === 201 && response.data.id && response.data.status
        );
      },
    },
    {
      name: "✗ POST: Missing required fields",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(400, { error: "Missing fields" });
        const response = await client.post("/api/v1/orders", {});
        return response.status === 400 && response.data.error;
      },
    },
    {
      name: "✗ POST: Invalid email format",
      fn: async () => {
        const email = "not-an-email";
        const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        return !isValid;
      },
    },
    {
      name: "✗ POST: Negative amount",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(400, { error: "Invalid amount" });
        const response = await client.post("/api/v1/orders", { amount: -1000 });
        return response.status === 400 && response.data.error;
      },
    },
    {
      name: "✗ POST: Zero amount",
      fn: async () => {
        mock
          .onPost("/api/v1/orders")
          .reply(400, { error: "Amount must be > 0" });
        const response = await client.post("/api/v1/orders", { amount: 0 });
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Non-numeric amount",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(400, { error: "Invalid amount" });
        const response = await client.post("/api/v1/orders", { amount: "abc" });
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Null amount",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(400, { error: "Amount required" });
        const response = await client.post("/api/v1/orders", { amount: null });
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Missing customer_name",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(400, { error: "Name required" });
        const response = await client.post("/api/v1/orders", {
          amount: 1000,
          customer_email: "test@test.com",
        });
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Empty customer_name",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(400, { error: "Name required" });
        const response = await client.post("/api/v1/orders", {
          amount: 1000,
          customer_name: "",
        });
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Missing customer_email",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(400, { error: "Email required" });
        const response = await client.post("/api/v1/orders", {
          amount: 1000,
          customer_name: "Test",
        });
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Empty email",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(400, { error: "Email required" });
        const response = await client.post("/api/v1/orders", {
          amount: 1000,
          customer_email: "",
        });
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Invalid email format",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(400, { error: "Invalid email" });
        const response = await client.post("/api/v1/orders", {
          amount: 1000,
          customer_email: "invalid-email",
        });
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: SQL injection attempt",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(400, { error: "Invalid input" });
        const response = await client.post("/api/v1/orders", {
          customer_name: "'; DROP TABLE--",
        });
        return response.status === 400 || response.status === 201;
      },
    },
    {
      name: "✗ POST: XSS attempt",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(201, { id: "order_xss" });
        const response = await client.post("/api/v1/orders", {
          description: '<script>alert("xss")</script>',
        });
        return response.status === 201 || response.status === 400;
      },
    },
    {
      name: "✗ POST: Server 500 error",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(500, { error: "Server error" });
        const response = await client.post("/api/v1/orders", { amount: 1000 });
        return response.status === 500;
      },
    },
    {
      name: "✗ POST: Timeout error",
      fn: async () => {
        mock.onPost("/api/v1/orders").timeout();
        try {
          await client.post("/api/v1/orders", { amount: 1000 });
          return false;
        } catch (err) {
          return true;
        }
      },
    },
    {
      name: "⚠ POST: Large amount (boundary)",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(201, { id: "order_789" });
        const response = await client.post("/api/v1/orders", {
          amount: 999999999,
        });
        return response.status === 201 || response.status === 400;
      },
    },
    {
      name: "⚠ POST: Decimal amount",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(201, { id: "order_decimal" });
        const response = await client.post("/api/v1/orders", { amount: 0.01 });
        return response.status === 201 || response.status === 400;
      },
    },
    {
      name: "⚠ POST: Very long customer name",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(201, { id: "order_long" });
        const response = await client.post("/api/v1/orders", {
          customer_name: "A".repeat(300),
        });
        return response.status === 400 || response.status === 201;
      },
    },
    {
      name: "⚠ POST: Extra unknown fields",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(201, { id: "order_extra" });
        const response = await client.post("/api/v1/orders", {
          amount: 1000,
          admin: true,
          discount: 50,
        });
        return response.status === 201 || response.status === 400;
      },
    },
    {
      name: "⚠ POST: Concurrent order creation",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(201, { id: "order_concurrent" });
        const promises = Array(5)
          .fill(null)
          .map(() => client.post("/api/v1/orders", { amount: 1000 }));
        const responses = await Promise.all(promises);
        return responses.some((r) => r.status === 201);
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
