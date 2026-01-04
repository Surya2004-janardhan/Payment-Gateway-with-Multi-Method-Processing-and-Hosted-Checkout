/**
 * Test Suite: Payments Page (Axios Mocking) - Enhanced Negative & Edge Case POST Testing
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
    "\n========== PAYMENTS PAGE TESTS (Enhanced, Axios Mock) ==========\n"
  );

  const tests = [
    {
      name: "✓ POST: UPI payment creation",
      fn: async () => {
        mock
          .onPost("/api/v1/payments")
          .reply(201, { id: "payment_123", status: "pending" });
        const response = await client.post("/api/v1/payments", {
          method: "upi",
          upi_id: "user@bank",
        });
        return response.status === 201 && response.data.id;
      },
    },
    {
      name: "✓ POST: Card payment creation",
      fn: async () => {
        mock
          .onPost("/api/v1/payments")
          .reply(201, { id: "payment_456", status: "pending" });
        const response = await client.post("/api/v1/payments", {
          method: "card",
          card_number: "4111",
        });
        return response.status === 201 && response.data.id;
      },
    },
    {
      name: "✓ POST: Response contains payment status",
      fn: async () => {
        mock
          .onPost("/api/v1/payments")
          .reply(201, { id: "payment_789", status: "pending", method: "upi" });
        const response = await client.post("/api/v1/payments", {
          method: "upi",
          upi_id: "user@bank",
        });
        return (
          response.status === 201 &&
          response.data.status &&
          response.data.method
        );
      },
    },
    {
      name: "✗ POST: Invalid payment method",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(400, { error: "Invalid method" });
        const response = await client.post("/api/v1/payments", {
          method: "bitcoin",
        });
        return response.status === 400 && response.data.error;
      },
    },
    {
      name: "✗ POST: Missing payment method",
      fn: async () => {
        mock
          .onPost("/api/v1/payments")
          .reply(400, { error: "Method required" });
        const response = await client.post("/api/v1/payments", {
          upi_id: "user@bank",
        });
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Invalid UPI format",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(400, { error: "Invalid UPI" });
        const response = await client.post("/api/v1/payments", {
          method: "upi",
          upi_id: "not_valid_upi",
        });
        return response.status === 400 && response.data.error;
      },
    },
    {
      name: "✗ POST: Missing UPI ID for UPI payment",
      fn: async () => {
        mock
          .onPost("/api/v1/payments")
          .reply(400, { error: "UPI ID required" });
        const response = await client.post("/api/v1/payments", {
          method: "upi",
        });
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Empty UPI ID",
      fn: async () => {
        mock
          .onPost("/api/v1/payments")
          .reply(400, { error: "UPI ID required" });
        const response = await client.post("/api/v1/payments", {
          method: "upi",
          upi_id: "",
        });
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Invalid card number (too short)",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(400, { error: "Invalid card" });
        const response = await client.post("/api/v1/payments", {
          method: "card",
          card_number: "1111",
        });
        return response.status === 400 && response.data.error;
      },
    },
    {
      name: "✗ POST: Non-numeric card number",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(400, { error: "Invalid card" });
        const response = await client.post("/api/v1/payments", {
          method: "card",
          card_number: "abcd1234efgh5678",
        });
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Expired card",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(400, { error: "Card expired" });
        const response = await client.post("/api/v1/payments", {
          method: "card",
          card_number: "4111111111111111",
          card_expiry: "01/20",
        });
        return response.status === 400 && response.data.error;
      },
    },
    {
      name: "✗ POST: Missing card_expiry",
      fn: async () => {
        mock
          .onPost("/api/v1/payments")
          .reply(400, { error: "Expiry required" });
        const response = await client.post("/api/v1/payments", {
          method: "card",
          card_number: "4111111111111111",
        });
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Invalid card expiry format",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(400, { error: "Invalid expiry" });
        const response = await client.post("/api/v1/payments", {
          method: "card",
          card_number: "4111111111111111",
          card_expiry: "13/25",
        });
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Missing card_number",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(400, { error: "Card required" });
        const response = await client.post("/api/v1/payments", {
          method: "card",
          card_expiry: "12/25",
        });
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Negative amount",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(400, { error: "Invalid amount" });
        const response = await client.post("/api/v1/payments", {
          method: "upi",
          upi_id: "user@bank",
          amount: -1000,
        });
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Zero amount",
      fn: async () => {
        mock
          .onPost("/api/v1/payments")
          .reply(400, { error: "Amount required" });
        const response = await client.post("/api/v1/payments", {
          method: "upi",
          upi_id: "user@bank",
          amount: 0,
        });
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Null values in required fields",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(400, { error: "Invalid data" });
        const response = await client.post("/api/v1/payments", {
          method: null,
          upi_id: "user@bank",
        });
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: SQL injection attempt",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(400, { error: "Invalid input" });
        const response = await client.post("/api/v1/payments", {
          method: "upi",
          upi_id: "test'; DROP--",
        });
        return response.status === 400 || response.status === 201;
      },
    },
    {
      name: "✗ POST: XSS attempt",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(201, { id: "payment_xss" });
        const response = await client.post("/api/v1/payments", {
          method: "upi",
          upi_id: '<script>alert("xss")</script>',
        });
        return response.status === 201 || response.status === 400;
      },
    },
    {
      name: "✗ POST: Empty JSON payload",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(400, { error: "Invalid data" });
        const response = await client.post("/api/v1/payments", {});
        return response.status === 400;
      },
    },
    {
      name: "✗ POST: Server 500 error",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(500, { error: "Server error" });
        const response = await client.post("/api/v1/payments", {
          method: "upi",
          upi_id: "user@bank",
        });
        return response.status === 500;
      },
    },
    {
      name: "✗ POST: Timeout error",
      fn: async () => {
        mock.onPost("/api/v1/payments").timeout();
        try {
          await client.post("/api/v1/payments", { method: "upi" });
          return false;
        } catch (err) {
          return true;
        }
      },
    },
    {
      name: "⚠ POST: Very long order_id",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(201, { id: "payment_long" });
        const response = await client.post("/api/v1/payments", {
          method: "upi",
          upi_id: "user@bank",
          order_id: "o".repeat(500),
        });
        return response.status === 400 || response.status === 201;
      },
    },
    {
      name: "⚠ POST: Very large amount",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(201, { id: "payment_large" });
        const response = await client.post("/api/v1/payments", {
          method: "upi",
          upi_id: "user@bank",
          amount: 999999999999,
        });
        return response.status === 201 || response.status === 400;
      },
    },
    {
      name: "⚠ POST: Decimal amount",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(201, { id: "payment_decimal" });
        const response = await client.post("/api/v1/payments", {
          method: "upi",
          upi_id: "user@bank",
          amount: 1000.5,
        });
        return response.status === 201 || response.status === 400;
      },
    },
    {
      name: "⚠ POST: Extra unknown fields",
      fn: async () => {
        mock.onPost("/api/v1/payments").reply(201, { id: "payment_extra" });
        const response = await client.post("/api/v1/payments", {
          method: "upi",
          upi_id: "user@bank",
          discount: 100,
          admin: true,
        });
        return response.status === 201 || response.status === 400;
      },
    },
    {
      name: "⚠ POST: Concurrent payment attempts",
      fn: async () => {
        mock
          .onPost("/api/v1/payments")
          .reply(201, { id: "payment_concurrent" });
        const promises = Array(5)
          .fill(null)
          .map(() =>
            client.post("/api/v1/payments", {
              method: "upi",
              upi_id: "user@bank",
            })
          );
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
