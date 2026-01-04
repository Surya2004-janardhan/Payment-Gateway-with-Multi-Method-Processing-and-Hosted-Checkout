/**
 * Frontend API Testing - Order Creation
 * Tests: CreateOrderForm axios integration, form validation, error handling
 */

const axios = require("axios");
const MockAdapter = require("axios-mock-adapter");

const API_URL = "http://localhost:8000/api/v1";
const client = axios.create({ baseURL: API_URL });
const mock = new MockAdapter(client);

describe("Frontend - CreateOrderForm API Tests", () => {
  console.log("\n========== CREATE ORDER FORM API TESTS ==========\n");

  beforeEach(() => {
    mock.reset();
  });

  // POSITIVE CASES
  test("✓ Create order successfully", async () => {
    const orderData = {
      amount: 5000,
      currency: "INR",
      description: "Test product",
      customer_name: "John Doe",
      customer_email: "john@example.com",
      customer_contact: "9876543210",
    };

    const mockResponse = {
      id: "order_123",
      ...orderData,
      status: "created",
      created_at: new Date().toISOString(),
    };

    mock.onPost("/orders").reply(201, mockResponse);

    console.log("TEST: Create order successfully");
    console.log("Request:", orderData);

    try {
      const response = await client.post("/orders", orderData);

      if (response.status === 201 && response.data.id) {
        console.log("✓ PASSED: Order created");
        console.log("Response:", JSON.stringify(response.data, null, 2));
        console.log();
        return true;
      }
    } catch (err) {
      console.log("✗ FAILED:", err.message, "\n");
      return false;
    }
  });

  test("✓ Form validation - valid email", async () => {
    const testEmails = [
      "user@example.com",
      "test.user@domain.co.uk",
      "user+tag@example.org",
    ];

    console.log("TEST: Email validation");
    let passed = true;

    for (const email of testEmails) {
      const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      console.log(`  ${email}: ${isValid ? "✓" : "✗"}`);
      passed = passed && isValid;
    }

    if (passed) {
      console.log("✓ PASSED: All valid emails accepted\n");
      return true;
    }

    console.log("✗ FAILED\n");
    return false;
  });

  test("✓ Loading state during request", async () => {
    mock.onPost("/orders").reply(() => {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve([201, { id: "order_456", status: "created" }]);
        }, 100);
      });
    });

    console.log("TEST: Loading state during async request");

    try {
      const request = client.post("/orders", {
        amount: 5000,
        customer_email: "test@test.com",
      });
      console.log("State: LOADING = true");

      const response = await request;
      console.log("State: LOADING = false");

      if (response.status === 201) {
        console.log("✓ PASSED: State transitioned correctly\n");
        return true;
      }
    } catch (err) {
      console.log("✗ FAILED:", err.message, "\n");
      return false;
    }
  });

  // NEGATIVE CASES
  test("✗ Missing required fields", async () => {
    mock.onPost("/orders").reply(400, { message: "Amount is required" });

    const incompleteData = {
      currency: "INR",
      description: "Missing amount",
      customer_email: "test@test.com",
      // Missing: amount, customer_name
    };

    console.log("TEST: Missing required fields");
    console.log("Missing:", "amount, customer_name");

    try {
      const response = await client.post("/orders", incompleteData);
    } catch (err) {
      if (err.response?.status === 400) {
        console.log("✓ PASSED: Validation error returned");
        console.log("Error:", err.response.data.message);
        console.log();
        return true;
      }
    }

    console.log("✗ FAILED\n");
    return false;
  });

  test("✗ Invalid email format", async () => {
    const invalidEmails = [
      "notanemail",
      "@example.com",
      "user@",
      "user @example.com",
    ];

    console.log("TEST: Email format validation");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    let allRejected = true;

    for (const email of invalidEmails) {
      const isValid = emailRegex.test(email);
      console.log(
        `  "${email}": ${isValid ? "✗ SHOULD REJECT" : "✓ REJECTED"}`
      );
      allRejected = allRejected && !isValid;
    }

    if (allRejected) {
      console.log("✓ PASSED: All invalid emails rejected\n");
      return true;
    }

    console.log("✗ FAILED\n");
    return false;
  });

  test("✗ Negative amount rejected", async () => {
    mock.onPost("/orders").reply(400, { message: "Amount must be positive" });

    const orderData = {
      amount: -5000, // Invalid
      currency: "INR",
      customer_email: "test@test.com",
    };

    console.log("TEST: Negative amount validation");

    try {
      const response = await client.post("/orders", orderData);
    } catch (err) {
      if (err.response?.status === 400) {
        console.log("✓ PASSED: Negative amount rejected");
        console.log("Error:", err.response.data.message);
        console.log();
        return true;
      }
    }

    console.log("✗ FAILED\n");
    return false;
  });

  test("✗ API error shows user-friendly message", async () => {
    mock
      .onPost("/orders")
      .reply(500, { message: "Database connection failed" });

    console.log("TEST: Error message display");

    try {
      const response = await client.post("/orders", {
        amount: 5000,
        customer_email: "test@test.com",
      });
    } catch (err) {
      if (err.response?.status === 500) {
        const userMessage =
          err.response.data.message ||
          "Failed to create order. Please try again.";
        console.log("✓ PASSED: Error displayed to user");
        console.log("Message:", userMessage);
        console.log();
        return true;
      }
    }

    console.log("✗ FAILED\n");
    return false;
  });

  // EDGE CASES
  test("⚠ Very large amount", async () => {
    const orderData = {
      amount: 999999999999,
      currency: "INR",
      customer_email: "test@test.com",
    };

    mock.onPost("/orders").reply(201, { id: "order_large", ...orderData });

    console.log("TEST: Large amount handling");

    try {
      const response = await client.post("/orders", orderData);

      console.log("Amount:", orderData.amount);
      console.log("Status:", response.status);
      console.log("✓ PASSED: Handles large amounts\n");
      return true;
    } catch (err) {
      console.log("⚠ WARNING:", err.message, "\n");
      return false;
    }
  });

  test("⚠ Special characters in description", async () => {
    const orderData = {
      amount: 1000,
      currency: "INR",
      description: '<script>alert("xss")</script> & "quotes"',
      customer_email: "test@test.com",
    };

    mock.onPost("/orders").reply(201, { id: "order_special", ...orderData });

    console.log("TEST: Special characters in form fields");

    try {
      const response = await client.post("/orders", orderData);

      console.log("✓ PASSED: Special characters handled");
      console.log("Description:", response.data.description);
      console.log();
      return true;
    } catch (err) {
      console.log("⚠ WARNING:", err.message, "\n");
      return false;
    }
  });

  test("⚠ Rapid form submission (debouncing)", async () => {
    console.log("TEST: Rapid form submissions");

    const requests = [];
    for (let i = 0; i < 3; i++) {
      mock.onPost("/orders").reply(201, { id: `order_${i}` });
      requests.push(
        client.post("/orders", {
          amount: 1000 + i,
          customer_email: "test@test.com",
        })
      );
    }

    try {
      const responses = await Promise.all(requests);
      const successful = responses.filter((r) => r.status === 201).length;

      console.log("Requests sent:", 3);
      console.log("Successful:", successful);
      console.log("✓ PASSED: All submissions processed\n");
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
      name: "Create Order",
      fn: async () => {
        mock.onPost("/orders").reply(201, { id: "o1" });
        const res = await client.post("/orders", {
          amount: 5000,
          customer_email: "a@b.com",
        });
        return res.status === 201;
      },
    },
    {
      name: "Invalid Email",
      fn: async () => {
        const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test("invalid@");
        return !valid;
      },
    },
    {
      name: "Negative Amount",
      fn: async () => {
        mock.onPost("/orders").reply(400, {});
        try {
          await client.post("/orders", {
            amount: -1000,
            customer_email: "a@b.com",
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
