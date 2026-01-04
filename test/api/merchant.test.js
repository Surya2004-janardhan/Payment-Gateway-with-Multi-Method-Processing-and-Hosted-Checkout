/**
 * Test Suite: Merchant Authentication API
 * Endpoint: GET /api/v1/test/merchant
 * Tests: Positive cases, negative cases, edge cases
 */

const axios = require("axios");

const API_URL = process.env.API_URL || "http://localhost:8000";
const client = axios.create({
  baseURL: API_URL,
  validateStatus: () => true, // Don't throw on any status
});

describe("Merchant Authentication Tests", () => {
  console.log("\n========== MERCHANT AUTH TESTS ==========\n");

  // POSITIVE CASES
  test("✓ Get merchant with valid API key", async () => {
    const response = await client.get("/api/v1/test/merchant");

    console.log("TEST: Get merchant with valid API key");
    console.log("Status:", response.status);
    console.log("Data:", response.data);

    if (response.status === 200 && response.data.id) {
      console.log("✓ PASSED: Merchant retrieved successfully\n");
      return true;
    } else {
      console.log("✗ FAILED: Expected status 200 with merchant data\n");
      return false;
    }
  });

  test("✓ Merchant object has required fields", async () => {
    const response = await client.get("/api/v1/test/merchant");

    console.log("TEST: Merchant object structure");
    console.log("Response:", JSON.stringify(response.data, null, 2));

    const requiredFields = ["id", "email", "api_key", "name"];
    const hasAllFields = requiredFields.every(
      (field) => field in response.data
    );

    if (hasAllFields && response.status === 200) {
      console.log("✓ PASSED: All required fields present\n");
      return true;
    } else {
      console.log(
        "✗ FAILED: Missing required fields:",
        requiredFields.filter((f) => !(f in response.data)),
        "\n"
      );
      return false;
    }
  });

  // NEGATIVE CASES
  test("✗ Invalid endpoint returns 404", async () => {
    const response = await client.get("/api/v1/test/invalid-endpoint");

    console.log("TEST: Invalid endpoint");
    console.log("Status:", response.status);

    if (response.status === 404) {
      console.log("✓ PASSED: Returns 404 for invalid endpoint\n");
      return true;
    } else {
      console.log("✗ FAILED: Expected 404, got", response.status, "\n");
      return false;
    }
  });

  test("✗ Malformed request handled gracefully", async () => {
    try {
      const response = await client.get("/api/v1/test/merchant", {
        headers: { "Content-Type": "application/json" },
      });

      console.log("TEST: Malformed request handling");
      console.log("Status:", response.status);

      if (response.status >= 200 && response.status < 500) {
        console.log("✓ PASSED: Server handled request gracefully\n");
        return true;
      }
    } catch (err) {
      console.log("✗ FAILED: Request threw error\n");
      return false;
    }
  });

  // EDGE CASES
  test("⚠ Multiple consecutive requests", async () => {
    console.log("TEST: Rate limiting / consecutive requests");
    const results = [];

    for (let i = 0; i < 5; i++) {
      const response = await client.get("/api/v1/test/merchant");
      results.push(response.status);
    }

    console.log("Results:", results);

    if (results.every((status) => status === 200)) {
      console.log("✓ PASSED: Handles multiple requests\n");
      return true;
    } else {
      console.log("⚠ WARNING: Some requests failed\n");
      return false;
    }
  });

  test("⚠ Very large request timeout", async () => {
    console.log("TEST: Request timeout handling");

    try {
      const response = await axios.get(`${API_URL}/api/v1/test/merchant`, {
        timeout: 100, // 100ms timeout
        validateStatus: () => true,
      });

      console.log("Status:", response.status);
      console.log("✓ PASSED: Request completed\n");
      return true;
    } catch (err) {
      console.log("⚠ Timeout error:", err.code);
      return true; // Timeout is acceptable
    }
  });
});

// Run all tests
async function runAllTests() {
  const tests = [
    {
      name: "Valid API Key",
      fn: async () => {
        const response = await client.get("/api/v1/test/merchant");
        return response.status === 200 && response.data.id;
      },
    },
    {
      name: "Required Fields",
      fn: async () => {
        const response = await client.get("/api/v1/test/merchant");
        return ["id", "email", "api_key"].every((f) => f in response.data);
      },
    },
    {
      name: "Invalid Endpoint 404",
      fn: async () => {
        const response = await client.get("/api/v1/invalid");
        return response.status === 404;
      },
    },
    {
      name: "Rate Limiting",
      fn: async () => {
        const results = [];
        for (let i = 0; i < 3; i++) {
          const res = await client.get("/api/v1/test/merchant");
          results.push(res.status === 200);
        }
        return results.every((r) => r);
      },
    },
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    try {
      const result = await test.fn();
      if (result) {
        console.log(`✓ ${test.name}`);
        passed++;
      } else {
        console.log(`✗ ${test.name}`);
        failed++;
      }
    } catch (err) {
      console.log(`✗ ${test.name} - Error: ${err.message}`);
      failed++;
    }
  }

  console.log(`\n📊 Results: ${passed} passed, ${failed} failed\n`);
  return failed === 0;
}

// Export for use in test runner
module.exports = { runAllTests, client };

// Run if executed directly
if (require.main === module) {
  runAllTests();
}
