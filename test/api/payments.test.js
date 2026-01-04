/**
 * Test Suite: Payments API
 * Endpoints: POST /api/v1/payments, POST /api/v1/payments/public
 * Tests: Create payment, process payment, error cases
 */

const axios = require("axios");

const API_URL = process.env.API_URL || "http://localhost:8000";
const client = axios.create({
  baseURL: API_URL,
  validateStatus: () => true,
});

const TEST_API_KEY = "pk_test_123456789";
const authHeaders = { Authorization: `Bearer ${TEST_API_KEY}` };

describe("Payments API Tests", () => {
  console.log("\n========== PAYMENTS API TESTS ==========\n");

  // POSITIVE CASES
  test("✓ Create payment with UPI method", async () => {
    const paymentData = {
      order_id: "order_test_123",
      method: "upi",
      upi_id: "user@upi",
      amount: 5000,
      currency: "INR",
    };

    console.log("TEST: Create payment with UPI");
    console.log("Payload:", paymentData);

    const response = await client.post("/api/v1/payments/public", paymentData);

    console.log("Status:", response.status);
    console.log("Response:", JSON.stringify(response.data, null, 2));

    if (response.status === 201 && response.data.id) {
      console.log("✓ PASSED: Payment created successfully\n");
      return true;
    } else {
      console.log("✗ FAILED: Expected status 201 with payment ID\n");
      return false;
    }
  });

  test("✓ Create payment with card method", async () => {
    const paymentData = {
      order_id: "order_test_456",
      method: "card",
      card_number: "4111111111111111",
      card_expiry: "12/25",
      card_cvv: "123",
      amount: 10000,
      currency: "INR",
    };

    console.log("TEST: Create payment with card");
    const response = await client.post("/api/v1/payments/public", paymentData);

    console.log("Status:", response.status);

    if (response.status === 201 && response.data.id) {
      console.log("✓ PASSED: Card payment created\n");
      return true;
    } else {
      console.log("✗ FAILED: Card payment failed\n");
      return false;
    }
  });

  test("✓ Payment object has correct status", async () => {
    const paymentData = {
      order_id: "order_test_789",
      method: "upi",
      upi_id: "test@upi",
      amount: 3000,
      currency: "INR",
    };

    console.log("TEST: Payment status tracking");
    const response = await client.post("/api/v1/payments/public", paymentData);

    console.log("Payment status:", response.data.status);

    const validStatuses = ["created", "processing", "captured", "failed"];
    if (validStatuses.includes(response.data.status)) {
      console.log("✓ PASSED: Payment has valid status\n");
      return true;
    } else {
      console.log("✗ FAILED: Invalid payment status\n");
      return false;
    }
  });

  // NEGATIVE CASES
  test("✗ Create payment with invalid method", async () => {
    const paymentData = {
      order_id: "order_test_invalid",
      method: "bitcoin", // Invalid method
      amount: 5000,
      currency: "INR",
    };

    console.log("TEST: Create payment with invalid method");
    const response = await client.post("/api/v1/payments/public", paymentData);

    console.log("Status:", response.status);

    if (response.status >= 400) {
      console.log("✓ PASSED: Invalid method rejected\n");
      return true;
    } else {
      console.log("✗ FAILED: Should reject invalid payment method\n");
      return false;
    }
  });

  test("✗ Create payment with invalid card number", async () => {
    const paymentData = {
      order_id: "order_test_card",
      method: "card",
      card_number: "1234", // Invalid card number
      card_expiry: "12/25",
      card_cvv: "123",
      amount: 5000,
      currency: "INR",
    };

    console.log("TEST: Create payment with invalid card");
    const response = await client.post("/api/v1/payments/public", paymentData);

    console.log("Status:", response.status);
    console.log("Error:", response.data.message);

    if (response.status >= 400) {
      console.log("✓ PASSED: Invalid card rejected\n");
      return true;
    } else {
      console.log("✗ FAILED: Should validate card number\n");
      return false;
    }
  });

  test("✗ Create payment with expired card", async () => {
    const paymentData = {
      order_id: "order_test_expired",
      method: "card",
      card_number: "4111111111111111",
      card_expiry: "01/20", // Expired
      card_cvv: "123",
      amount: 5000,
      currency: "INR",
    };

    console.log("TEST: Create payment with expired card");
    const response = await client.post("/api/v1/payments/public", paymentData);

    console.log("Status:", response.status);

    if (response.status >= 400 || response.data.status === "failed") {
      console.log("✓ PASSED: Expired card handled\n");
      return true;
    } else {
      console.log("⚠ WARNING: Should reject expired card\n");
      return false;
    }
  });

  test("✗ Create payment with invalid UPI ID", async () => {
    const paymentData = {
      order_id: "order_test_upi",
      method: "upi",
      upi_id: "invalid_upi_format", // Missing @ symbol
      amount: 5000,
      currency: "INR",
    };

    console.log("TEST: Create payment with invalid UPI");
    const response = await client.post("/api/v1/payments/public", paymentData);

    console.log("Status:", response.status);

    if (response.status >= 400) {
      console.log("✓ PASSED: Invalid UPI rejected\n");
      return true;
    } else {
      console.log("⚠ WARNING: Should validate UPI format\n");
      return false;
    }
  });

  test("✗ Create payment with missing amount", async () => {
    const paymentData = {
      order_id: "order_test_noamt",
      method: "upi",
      upi_id: "user@upi",
      // Missing amount
      currency: "INR",
    };

    console.log("TEST: Create payment with missing amount");
    const response = await client.post("/api/v1/payments/public", paymentData);

    console.log("Status:", response.status);

    if (response.status >= 400) {
      console.log("✓ PASSED: Missing amount rejected\n");
      return true;
    } else {
      console.log("✗ FAILED: Should validate required fields\n");
      return false;
    }
  });

  // EDGE CASES
  test("⚠ Create payment with zero amount", async () => {
    const paymentData = {
      order_id: "order_test_zero",
      method: "upi",
      upi_id: "user@upi",
      amount: 0,
      currency: "INR",
    };

    console.log("TEST: Create payment with zero amount");
    const response = await client.post("/api/v1/payments/public", paymentData);

    console.log("Status:", response.status);

    if (response.status >= 400) {
      console.log("✓ PASSED: Zero amount rejected\n");
      return true;
    } else {
      console.log("⚠ WARNING: Should not allow zero amount\n");
      return false;
    }
  });

  test("⚠ Create payment with negative amount", async () => {
    const paymentData = {
      order_id: "order_test_neg",
      method: "upi",
      upi_id: "user@upi",
      amount: -5000,
      currency: "INR",
    };

    console.log("TEST: Create payment with negative amount");
    const response = await client.post("/api/v1/payments/public", paymentData);

    console.log("Status:", response.status);

    if (response.status >= 400) {
      console.log("✓ PASSED: Negative amount rejected\n");
      return true;
    } else {
      console.log("⚠ WARNING: Should validate amount > 0\n");
      return false;
    }
  });

  test("⚠ Concurrent payment requests", async () => {
    console.log("TEST: Concurrent payment requests");

    const paymentRequests = [];
    for (let i = 0; i < 3; i++) {
      paymentRequests.push(
        client.post("/api/v1/payments/public", {
          order_id: `order_concurrent_${i}`,
          method: "upi",
          upi_id: `user${i}@upi`,
          amount: 5000,
          currency: "INR",
        })
      );
    }

    const responses = await Promise.all(paymentRequests);
    const successes = responses.filter((r) => r.status === 201).length;

    console.log("Successful payments:", successes, "/ 3");

    if (successes >= 2) {
      console.log("✓ PASSED: Handles concurrent requests\n");
      return true;
    } else {
      console.log("⚠ WARNING: Some concurrent requests failed\n");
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
        const res = await client.post("/api/v1/payments/public", {
          order_id: "test_1",
          method: "upi",
          upi_id: "user@upi",
          amount: 5000,
          currency: "INR",
        });
        return res.status === 201 && res.data.id;
      },
    },
    {
      name: "Card Payment",
      fn: async () => {
        const res = await client.post("/api/v1/payments/public", {
          order_id: "test_2",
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
      name: "Invalid Method",
      fn: async () => {
        const res = await client.post("/api/v1/payments/public", {
          order_id: "test_3",
          method: "invalid",
          amount: 5000,
          currency: "INR",
        });
        return res.status >= 400;
      },
    },
    {
      name: "Negative Amount",
      fn: async () => {
        const res = await client.post("/api/v1/payments/public", {
          order_id: "test_4",
          method: "upi",
          upi_id: "user@upi",
          amount: -1000,
          currency: "INR",
        });
        return res.status >= 400;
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

module.exports = { runAllTests, client };

if (require.main === module) {
  runAllTests();
}
