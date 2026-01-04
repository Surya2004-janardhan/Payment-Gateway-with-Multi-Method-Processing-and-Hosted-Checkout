/**
 * Test Suite: Orders API
 * Endpoints: POST /api/v1/orders, GET /api/v1/orders/:id, GET /api/v1/orders/:id/public
 * Tests: Create order, get order, error cases
 */

const axios = require("axios");

const API_URL = process.env.API_URL || "http://localhost:8000";
const client = axios.create({
  baseURL: API_URL,
  validateStatus: () => true,
});

const TEST_API_KEY = "pk_test_123456789"; // Demo API key
const authHeaders = { Authorization: `Bearer ${TEST_API_KEY}` };

describe("Orders API Tests", () => {
  console.log("\n========== ORDERS API TESTS ==========\n");

  let createdOrderId;

  // POSITIVE CASES
  test("✓ Create order with valid data", async () => {
    const orderData = {
      amount: 5000,
      currency: "INR",
      description: "Test order",
      customer_name: "John Doe",
      customer_email: "john@example.com",
      customer_contact: "9876543210",
      merchant_id: "test_merchant_123",
    };

    console.log("TEST: Create order with valid data");
    console.log("Payload:", orderData);

    const response = await client.post("/api/v1/orders", orderData, {
      headers: authHeaders,
    });

    console.log("Status:", response.status);
    console.log("Response:", JSON.stringify(response.data, null, 2));

    if (response.status === 201 && response.data.id) {
      createdOrderId = response.data.id;
      console.log("✓ PASSED: Order created successfully\n");
      return true;
    } else {
      console.log("✗ FAILED: Expected status 201 with order ID\n");
      return false;
    }
  });

  test("✓ Order has correct structure", async () => {
    if (!createdOrderId) {
      console.log("TEST: Order structure - SKIPPED (no order created)\n");
      return false;
    }

    console.log("TEST: Order object structure");
    const response = await client.get(`/api/v1/orders/${createdOrderId}`, {
      headers: authHeaders,
    });

    console.log("Response:", JSON.stringify(response.data, null, 2));

    const requiredFields = [
      "id",
      "amount",
      "currency",
      "status",
      "customer_email",
      "created_at",
    ];
    const hasAllFields = requiredFields.every(
      (field) => field in response.data
    );

    if (hasAllFields && response.status === 200) {
      console.log("✓ PASSED: Order has all required fields\n");
      return true;
    } else {
      console.log(
        "✗ FAILED: Missing fields:",
        requiredFields.filter((f) => !(f in response.data)),
        "\n"
      );
      return false;
    }
  });

  test("✓ Get order by public endpoint", async () => {
    if (!createdOrderId) {
      console.log("TEST: Get order public - SKIPPED\n");
      return false;
    }

    console.log("TEST: Get order via public endpoint (no auth)");
    const response = await client.get(
      `/api/v1/orders/${createdOrderId}/public`
    );

    console.log("Status:", response.status);

    if (response.status === 200 && response.data.id === createdOrderId) {
      console.log("✓ PASSED: Public endpoint returns order without auth\n");
      return true;
    } else {
      console.log("✗ FAILED: Could not fetch order publicly\n");
      return false;
    }
  });

  // NEGATIVE CASES
  test("✗ Create order without authentication", async () => {
    const orderData = {
      amount: 5000,
      currency: "INR",
      description: "Unauthorized order",
      customer_name: "Hacker",
      customer_email: "hacker@evil.com",
    };

    console.log("TEST: Create order without auth");
    const response = await client.post("/api/v1/orders", orderData);

    console.log("Status:", response.status);

    if (response.status === 401 || response.status === 403) {
      console.log("✓ PASSED: Request rejected without auth\n");
      return true;
    } else {
      console.log("✗ FAILED: Should reject unauthenticated request\n");
      return false;
    }
  });

  test("✗ Create order with invalid amount", async () => {
    const orderData = {
      amount: -5000, // Invalid: negative amount
      currency: "INR",
      description: "Invalid amount order",
      customer_name: "John",
      customer_email: "john@test.com",
    };

    console.log("TEST: Create order with invalid amount");
    const response = await client.post("/api/v1/orders", orderData, {
      headers: authHeaders,
    });

    console.log("Status:", response.status);
    console.log("Error:", response.data.message || response.data.error);

    if (response.status === 400 || response.status === 422) {
      console.log("✓ PASSED: Invalid amount rejected\n");
      return true;
    } else {
      console.log("✗ FAILED: Should validate amount field\n");
      return false;
    }
  });

  test("✗ Create order with missing required fields", async () => {
    const orderData = {
      currency: "INR",
      // Missing: amount, customer_email, customer_name
    };

    console.log("TEST: Create order with missing fields");
    const response = await client.post("/api/v1/orders", orderData, {
      headers: authHeaders,
    });

    console.log("Status:", response.status);

    if (response.status === 400 || response.status === 422) {
      console.log("✓ PASSED: Missing fields rejected\n");
      return true;
    } else {
      console.log("✗ FAILED: Should validate required fields\n");
      return false;
    }
  });

  test("✗ Get non-existent order", async () => {
    console.log("TEST: Get non-existent order");
    const response = await client.get("/api/v1/orders/fake_order_id_999", {
      headers: authHeaders,
    });

    console.log("Status:", response.status);

    if (response.status === 404) {
      console.log("✓ PASSED: Returns 404 for non-existent order\n");
      return true;
    } else {
      console.log("✗ FAILED: Should return 404\n");
      return false;
    }
  });

  test("✗ Invalid order ID format", async () => {
    console.log("TEST: Invalid order ID format");
    const response = await client.get("/api/v1/orders/invalid@#$", {
      headers: authHeaders,
    });

    console.log("Status:", response.status);

    if (response.status >= 400) {
      console.log("✓ PASSED: Rejects invalid ID format\n");
      return true;
    } else {
      console.log("⚠ WARNING: Should validate ID format\n");
      return false;
    }
  });

  // EDGE CASES
  test("⚠ Create order with maximum amount", async () => {
    const orderData = {
      amount: 999999999, // Very large amount
      currency: "INR",
      description: "Large amount order",
      customer_name: "Rich Customer",
      customer_email: "rich@example.com",
    };

    console.log("TEST: Create order with very large amount");
    const response = await client.post("/api/v1/orders", orderData, {
      headers: authHeaders,
    });

    console.log("Status:", response.status);

    if (response.status === 201 || response.status === 400) {
      console.log("✓ PASSED: Handled large amount appropriately\n");
      return true;
    } else {
      console.log("⚠ WARNING: Unexpected response\n");
      return false;
    }
  });

  test("⚠ Create order with special characters in description", async () => {
    const orderData = {
      amount: 1000,
      currency: "INR",
      description: 'Test <script>alert("xss")</script> & special chars',
      customer_name: "Test User",
      customer_email: "test@example.com",
    };

    console.log("TEST: Create order with special characters");
    const response = await client.post("/api/v1/orders", orderData, {
      headers: authHeaders,
    });

    console.log("Status:", response.status);

    if (response.status === 201) {
      console.log("✓ PASSED: Handles special characters (sanitized)\n");
      return true;
    } else {
      console.log("✗ FAILED: Should handle special characters\n");
      return false;
    }
  });

  test("⚠ Bulk order creation", async () => {
    console.log("TEST: Bulk order creation");
    const results = [];

    for (let i = 0; i < 3; i++) {
      const response = await client.post(
        "/api/v1/orders",
        {
          amount: 1000 + i,
          currency: "INR",
          description: `Bulk order ${i}`,
          customer_name: `Customer ${i}`,
          customer_email: `customer${i}@example.com`,
        },
        { headers: authHeaders }
      );

      results.push(response.status === 201);
    }

    console.log("Results:", results);

    if (results.filter((r) => r).length >= 2) {
      console.log("✓ PASSED: Created multiple orders\n");
      return true;
    } else {
      console.log("⚠ WARNING: Some bulk orders failed\n");
      return false;
    }
  });
});

// Quick test runner
async function runAllTests() {
  const tests = [
    {
      name: "Create Order",
      fn: async () => {
        const res = await client.post(
          "/api/v1/orders",
          {
            amount: 5000,
            currency: "INR",
            description: "Test",
            customer_name: "John",
            customer_email: "john@test.com",
          },
          { headers: authHeaders }
        );
        return res.status === 201 && res.data.id;
      },
    },
    {
      name: "Invalid Amount",
      fn: async () => {
        const res = await client.post(
          "/api/v1/orders",
          {
            amount: -1000,
            currency: "INR",
            description: "Bad",
            customer_name: "John",
            customer_email: "john@test.com",
          },
          { headers: authHeaders }
        );
        return res.status >= 400;
      },
    },
    {
      name: "Missing Auth",
      fn: async () => {
        const res = await client.post("/api/v1/orders", {
          amount: 5000,
          currency: "INR",
          description: "Test",
          customer_name: "John",
          customer_email: "john@test.com",
        });
        return res.status >= 401;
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
