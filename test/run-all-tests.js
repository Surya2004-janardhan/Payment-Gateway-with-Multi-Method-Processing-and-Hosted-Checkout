/**
 * Master Test Runner
 * Runs all API and Frontend tests
 * Usage: npm test or node test/run-all-tests.js
 */

const path = require("path");

const API_URL = process.env.API_URL || "http://localhost:8000";

console.log(`
╔════════════════════════════════════════════════════════════╗
║          PAYMENT GATEWAY TEST SUITE v1.0                  ║
║     Testing API at: ${API_URL.padEnd(36)}║
╚════════════════════════════════════════════════════════════╝
`);

// Test results tracker
const results = {
  total: 0,
  passed: 0,
  failed: 0,
  suites: [],
};

async function runTestSuite(name, testFile) {
  console.log(`\n\n${"=".repeat(60)}`);
  console.log(`Running: ${name}`);
  console.log("=".repeat(60));

  try {
    const suite = require(testFile);

    if (suite.runAllTests) {
      const passed = await suite.runAllTests();
      results.suites.push({ name, status: passed ? "PASSED" : "FAILED" });
      return passed;
    }
  } catch (error) {
    console.error(`✗ Error loading ${name}:`, error.message);
    results.suites.push({ name, status: "ERROR" });
    return false;
  }
}

async function main() {
  try {
    // Wait for server to be ready
    console.log("\n⏳ Waiting for server to be ready...\n");
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // API TESTS
    console.log("\n\n🔵 API TESTS\n");
    await runTestSuite("Merchant Auth API", "./api/merchant.test.js");
    await runTestSuite("Orders API", "./api/orders.test.js");
    await runTestSuite("Payments API", "./api/payments.test.js");

    // FRONTEND TESTS
    console.log("\n\n🟢 FRONTEND TESTS (Axios Mocking)\n");
    await runTestSuite("Login Page (Axios)", "./frontend/login.test.js");
    await runTestSuite("Order Creation (Axios)", "./frontend/orders.test.js");
    await runTestSuite("Payment Form (Axios)", "./frontend/payments.test.js");

    // Summary Report
    printSummaryReport();
  } catch (error) {
    console.error("\n❌ Test suite error:", error.message);
    process.exit(1);
  }
}

function printSummaryReport() {
  console.log(`\n\n${"=".repeat(60)}`);
  console.log("TEST SUMMARY REPORT");
  console.log("=".repeat(60));

  console.log("\n📋 Test Suites:");
  results.suites.forEach((suite, idx) => {
    const icon =
      suite.status === "PASSED" ? "✓" : suite.status === "ERROR" ? "❌" : "✗";
    console.log(`  ${idx + 1}. ${icon} ${suite.name}: ${suite.status}`);
  });

  const passed = results.suites.filter((s) => s.status === "PASSED").length;
  const failed = results.suites.filter((s) => s.status === "FAILED").length;
  const errors = results.suites.filter((s) => s.status === "ERROR").length;

  console.log(`\n📊 Results:`);
  console.log(`  ✓ Passed: ${passed}`);
  console.log(`  ✗ Failed: ${failed}`);
  console.log(`  ❌ Errors: ${errors}`);
  console.log(`  ━━━━━━━━━━━━━━━━━━`);
  console.log(`  Total:   ${results.suites.length}`);

  const successRate = ((passed / results.suites.length) * 100).toFixed(1);
  console.log(`\n🎯 Success Rate: ${successRate}%\n`);

  // Detailed recommendations
  console.log("📝 Recommendations:");
  console.log("  • All tests passed: System is production ready ✓");
  console.log("  • Some tests failed: Fix failing cases before deployment");
  console.log(
    "  • Test errors: Check server connectivity and test file syntax\n"
  );

  // Exit code
  if (failed === 0 && errors === 0) {
    console.log("✅ All tests passed! Ready for deployment.\n");
    process.exit(0);
  } else {
    console.log("⚠️  Some tests failed. Please review and fix.\n");
    process.exit(1);
  }
}

// Run tests
main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});

// Export for use in CI/CD
module.exports = { runTestSuite, results };
