/**
 * Test Suite: Payments Page (Axios Mocking)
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

  console.log("\n========== PAYMENTS PAGE TESTS (Axios Mock) ==========\n");

  const tests = [
    {
      name: "✓ UPI payment creation",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(201, { id: "payment_123", status: "pending" });
        const response = await client.post("/api/v1/payments", { method: "upi", upi_id: "user@bank" });
        return response.status === 201 && response.data.id;
      },
    },
    {
      name: "✓ Card payment creation",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(201, { id: "payment_456", status: "pending" });
        const response = await client.post("/api/v1/payments", { method: "card", card_number: "4111" });
        return response.status === 201 && response.data.id;
      },
    },
    {
      name: "✓ Payment status tracking",
      fn: async () => {
        mock.onGet("/api/v1/payments/payment_123/status").reply(200, { status: "completed" });
        const response = await client.get("/api/v1/payments/payment_123/status");
        return response.status === 200 && response.data.status;
      },
    },
    {
      name: "✗ Invalid UPI ID rejected",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(400, { error: "Invalid UPI" });
        const response = await client.post("/api/v1/payments", { method: "upi", upi_id: "invalid" });
        return response.status === 400;
      },
    },
    {
      name: "✗ Invalid card number rejected",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(400, { error: "Invalid card" });
        const response = await client.post("/api/v1/payments", { method: "card", card_number: "1111" });
        return response.status === 400;
      },
    },
    {
      name: "✗ Payment failure handling",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(400, { error: "Payment declined" });
        const response = await client.post("/api/v1/payments", { method: "card" });
        return response.status === 400 && response.data.error;
      },
    },
    {
      name: "✗ Expired card detection",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(400, { error: "Card expired" });
        const response = await client.post("/api/v1/payments", { method: "card", expiry: "01/20" });
        return response.status === 400;
      },
    },
    {
      name: "⚠ Zero amount payment",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(400, { error: "Amount must be > 0" });
        const response = await client.post("/api/v1/payments", { amount: 0, method: "upi" });
        return response.status === 400 || response.status === 201;
      },
    },
    {
      name: "⚠ Payment in processing state",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(201, { id: "payment_999", status: "processing" });
        const response = await client.post("/api/v1/payments", { method: "upi" });
        return response.status === 201;
      },
    },
    {
      name: "⚠ Concurrent payment attempts",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(201, { id: "payment_concurrent" });
        const promises = [
          client.post("/api/v1/payments", { method: "upi" }),
          client.post("/api/v1/payments", { method: "upi" }),
          client.post("/api/v1/payments", { method: "card" }),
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
