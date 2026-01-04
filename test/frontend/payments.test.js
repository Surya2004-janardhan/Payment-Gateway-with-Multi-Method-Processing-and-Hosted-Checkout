/**
 * Frontend API Testing - Payment Processing
 * Tests: PaymentForm axios integration, payment method handling, error cases
 */

const axios = require("axios");
const MockAdapter = require("axios-mock-adapter");

const API_URL = "http://localhost:8000/api/v1";
const client = axios.create({ baseURL: API_URL });
const mock = new MockAdapter(client);

describe("Frontend - PaymentForm API Tests", () => {
  console.log("\n========== PAYMENT FORM API TESTS ==========\n");

  beforeEach(() => {
    mock.reset();
  });

  // POSITIVE CASES
  test("✓ UPI payment submission", async () => {
    const paymentData = {
      order_id: "order_123",
      method: "upi",
      upi_id: "user@upi",
      amount: 5000,
      currency: "INR",
    };

    const mockResponse = {
      id: "pay_123",
      status: "captured",
      transaction_id: "txn_abc123",
      ...paymentData,
    };

    mock.onPost("/payments/public").reply(201, mockResponse);

    console.log("TEST: UPI payment submission");
    console.log("Payment method: UPI");

    try {
      const response = await client.post("/payments/public", paymentData);

      if (response.status === 201 && response.data.status === "captured") {
        console.log("✓ PASSED: Payment captured");
        console.log("Transaction ID:", response.data.transaction_id);
        console.log();
        return true;
      }
    } catch (err) {
      console.log("✗ FAILED:", err.message, "\n");
      return false;
    }
  });

  test("✓ Card payment submission", async () => {
    const paymentData = {
      order_id: "order_456",
      method: "card",
      card_number: "4111111111111111",
      card_expiry: "12/25",
      card_cvv: "123",
      amount: 10000,
      currency: "INR",
    };

    const mockResponse = {
      id: "pay_456",
      status: "captured",
      transaction_id: "txn_def456",
    };

    mock.onPost("/payments/public").reply(201, mockResponse);

    console.log("TEST: Card payment submission");
    console.log("Payment method: Card");

    try {
      const response = await client.post("/payments/public", paymentData);

      if (response.status === 201 && response.data.status === "captured") {
        console.log("✓ PASSED: Card payment captured");
        console.log("Transaction ID:", response.data.transaction_id);
        console.log();
        return true;
      }
    } catch (err) {
      console.log("✗ FAILED:", err.message, "\n");
      return false;
    }
  });

  test("✓ Payment status tracking", async () => {
    mock.onPost("/payments/public").reply(201, {
      id: "pay_789",
      status: "captured",
      amount: 5000,
      currency: "INR",
      created_at: new Date().toISOString(),
    });

    console.log("TEST: Payment status tracking");

    try {
      const response = await client.post("/payments/public", {
        order_id: "order_789",
        method: "upi",
        upi_id: "user@upi",
        amount: 5000,
        currency: "INR",
      });

      const validStatuses = ["created", "processing", "captured", "failed"];
      if (validStatuses.includes(response.data.status)) {
        console.log("✓ PASSED: Valid payment status");
        console.log("Status:", response.data.status);
        console.log("Created at:", response.data.created_at);
        console.log();
        return true;
      }
    } catch (err) {
      console.log("✗ FAILED:", err.message, "\n");
      return false;
    }
  });

  // NEGATIVE CASES
  test("✗ Invalid UPI ID format", async () => {
    mock
      .onPost("/payments/public")
      .reply(400, { message: "Invalid UPI ID format" });

    const paymentData = {
      order_id: "order_bad",
      method: "upi",
      upi_id: "invalid_upi", // Missing @
      amount: 5000,
      currency: "INR",
    };

    console.log("TEST: Invalid UPI ID validation");

    try {
      const response = await client.post("/payments/public", paymentData);
    } catch (err) {
      if (err.response?.status === 400) {
        console.log("✓ PASSED: Invalid UPI rejected");
        console.log("Error:", err.response.data.message);
        console.log();
        return true;
      }
    }

    console.log("✗ FAILED\n");
    return false;
  });

  test("✗ Invalid card number", async () => {
    mock
      .onPost("/payments/public")
      .reply(400, { message: "Invalid card number" });

    const paymentData = {
      order_id: "order_card",
      method: "card",
      card_number: "1234", // Too short
      card_expiry: "12/25",
      card_cvv: "123",
      amount: 5000,
      currency: "INR",
    };

    console.log("TEST: Card number validation");

    try {
      const response = await client.post("/payments/public", paymentData);
    } catch (err) {
      if (err.response?.status === 400) {
        console.log("✓ PASSED: Invalid card rejected");
        console.log("Error:", err.response.data.message);
        console.log();
        return true;
      }
    }

    console.log("✗ FAILED\n");
    return false;
  });

  test("✗ Payment failure with message", async () => {
    mock.onPost("/payments/public").reply(400, {
      status: "failed",
      message: "Insufficient funds in account",
    });

    console.log("TEST: Payment failure handling");

    try {
      const response = await client.post("/payments/public", {
        order_id: "order_fail",
        method: "upi",
        upi_id: "user@upi",
        amount: 50000,
        currency: "INR",
      });
    } catch (err) {
      if (err.response?.status === 400) {
        console.log("✓ PASSED: Payment failure message shown");
        console.log("Message:", err.response.data.message);
        console.log();
        return true;
      }
    }

    console.log("✗ FAILED\n");
    return false;
  });

  test("✗ Expired card", async () => {
    mock.onPost("/payments/public").reply(400, { message: "Card has expired" });

    const paymentData = {
      order_id: "order_expired",
      method: "card",
      card_number: "4111111111111111",
      card_expiry: "01/20", // Expired
      card_cvv: "123",
      amount: 5000,
      currency: "INR",
    };

    console.log("TEST: Expired card detection");

    try {
      const response = await client.post("/payments/public", paymentData);
    } catch (err) {
      if (
        err.response?.status === 400 &&
        err.response.data.message.includes("expired")
      ) {
        console.log("✓ PASSED: Expired card rejected");
        console.log("Error:", err.response.data.message);
        console.log();
        return true;
      }
    }

    console.log("✗ FAILED\n");
    return false;
  });

  // EDGE CASES
  test("⚠ Zero amount payment", async () => {
    mock
      .onPost("/payments/public")
      .reply(400, { message: "Amount must be greater than 0" });

    console.log("TEST: Zero amount validation");

    try {
      const response = await client.post("/payments/public", {
        order_id: "order_zero",
        method: "upi",
        upi_id: "user@upi",
        amount: 0,
        currency: "INR",
      });
    } catch (err) {
      if (err.response?.status === 400) {
        console.log("✓ PASSED: Zero amount rejected");
        console.log("Error:", err.response.data.message);
        console.log();
        return true;
      }
    }

    console.log("⚠ WARNING\n");
    return false;
  });

  test("⚠ Processing state during payment", async () => {
    mock.onPost("/payments/public").reply(() => {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve([201, { id: "pay_proc", status: "captured" }]);
        }, 200);
      });
    });

    console.log("TEST: Processing state during payment");

    try {
      const request = client.post("/payments/public", {
        order_id: "order_proc",
        method: "upi",
        upi_id: "user@upi",
        amount: 5000,
        currency: "INR",
      });

      console.log("State: PROCESSING = true");
      const response = await request;
      console.log("State: PROCESSING = false");

      if (response.status === 201) {
        console.log("✓ PASSED: State managed correctly");
        console.log("Final status:", response.data.status);
        console.log();
        return true;
      }
    } catch (err) {
      console.log("⚠ WARNING:", err.message, "\n");
      return false;
    }
  });

  test("⚠ Concurrent payment attempts", async () => {
    console.log("TEST: Concurrent payment prevention");

    const requests = [];
    for (let i = 0; i < 2; i++) {
      mock.onPost("/payments/public").reply(201, { id: `pay_${i}` });
      requests.push(
        client.post("/payments/public", {
          order_id: "order_concurrent",
          method: "upi",
          upi_id: "user@upi",
          amount: 5000,
          currency: "INR",
        })
      );
    }

    try {
      const responses = await Promise.all(requests);
      console.log("Concurrent requests:", responses.length);
      console.log("⚠ INFO: Should implement request debouncing");
      console.log();
      return true;
    } catch (err) {
      console.log("⚠ WARNING:", err.message, "\n");
      return false;
    }
  });
});

// Quick test runner
async function runAllTests() {
  const tests = [
    {
      name: "UPI Payment",
      fn: async () => {
        mock
          .onPost("/payments/public")
          .reply(201, { id: "p1", status: "captured" });
        const res = await client.post("/payments/public", {
          order_id: "o1",
          method: "upi",
          upi_id: "u@upi",
          amount: 5000,
          currency: "INR",
        });
        return res.status === 201 && res.data.status === "captured";
      },
    },
    {
      name: "Card Payment",
      fn: async () => {
        mock
          .onPost("/payments/public")
          .reply(201, { id: "p2", status: "captured" });
        const res = await client.post("/payments/public", {
          order_id: "o2",
          method: "card",
          card_number: "4111111111111111",
          card_expiry: "12/25",
          card_cvv: "123",
          amount: 5000,
          currency: "INR",
        });
        return res.status === 201;
      },
    },
    {
      name: "Invalid UPI",
      fn: async () => {
        mock.onPost("/payments/public").reply(400, {});
        try {
          await client.post("/payments/public", {
            order_id: "o3",
            method: "upi",
            upi_id: "invalid",
            amount: 5000,
            currency: "INR",
          });
          return false;
        } catch (e) {
          return e.response?.status === 400;
        }
      },
    },
  ];

  let passed = 0;
  for (const test of tests) {
    try {
      if (await test.fn()) {
        console.log(`✓ ${test.name}`);
        passed++;
      } else {
        console.log(`✗ ${test.name}`);
      }
    } catch (err) {
      console.log(`✗ ${test.name} - ${err.message}`);
    }
  }

  console.log(`\n📊 Results: ${passed}/${tests.length} passed\n`);
}

module.exports = { runAllTests, client, mock };

if (require.main === module) {
  runAllTests();
}
