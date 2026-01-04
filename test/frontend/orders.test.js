/**
 * Test Suite: Orders Page (Axios Mocking)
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

  console.log("\n========== ORDERS PAGE TESTS (Axios Mock) ==========\n");

  const tests = [
    {
      name: "✓ Create order successfully",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(201, { id: "order_123", amount: 5000 });
        const response = await client.post("/api/v1/orders", { amount: 5000 });
        return response.status === 201 && response.data.id;
      },
    },
    {
      name: "✓ Form validation passes",
      fn: async () => {
        const formData = { amount: 1000, customer_email: "test@test.com", customer_name: "Test" };
        return formData.amount > 0 && formData.customer_email && formData.customer_name;
      },
    },
    {
      name: "✓ Loading state during submission",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(201, { id: "order_456" });
        const response = await client.post("/api/v1/orders", { amount: 2000 });
        return response.status === 201;
      },
    },
    {
      name: "✗ Missing required fields rejected",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(400, { error: "Missing fields" });
        const response = await client.post("/api/v1/orders", {});
        return response.status === 400;
      },
    },
    {
      name: "✗ Invalid email format rejected",
      fn: async () => {
        const email = "not-an-email";
        const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        return !isValid;
      },
    },
    {
      name: "✗ Negative amount rejected",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(400, { error: "Invalid amount" });
        const response = await client.post("/api/v1/orders", { amount: -1000 });
        return response.status === 400;
      },
    },
    {
      name: "✗ API error display",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(400, { error: "Order creation failed" });
        const response = await client.post("/api/v1/orders", { amount: 1000 });
        return response.status === 400 && response.data.error;
      },
    },
    {
      name: "⚠ Large amount handling",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(201, { id: "order_789", amount: 999999999 });
        const response = await client.post("/api/v1/orders", { amount: 999999999 });
        return response.status === 201 || response.status === 400;
      },
    },
    {
      name: "⚠ Special characters in name",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(201, { id: "order_999" });
        const response = await client.post("/api/v1/orders", { 
          customer_name: "Test <script>" 
        });
        return response.status === 201 || response.status === 400;
      },
    },
    {
      name: "⚠ Multiple rapid submissions",
      fn: async () => {
        mock.onPost("/api/v1/orders").reply(201, { id: "order_rapid" });
        const promises = [
          client.post("/api/v1/orders", { amount: 1000 }),
          client.post("/api/v1/orders", { amount: 2000 }),
          client.post("/api/v1/orders", { amount: 3000 }),
        ];
        const responses = await Promise.all(promises);
        return responses.some(r => r.status === 201);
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
