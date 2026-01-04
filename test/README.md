# Payment Gateway Test Suite

Complete testing suite for Payment Gateway Project with API tests and Frontend axios mocking.

## 📁 Directory Structure

```
test/
├── api/                          # Backend API Tests
│   ├── merchant.test.js         # Authentication API tests
│   ├── orders.test.js           # Order creation & retrieval tests
│   └── payments.test.js         # Payment processing tests
├── frontend/                     # Frontend API Tests (Axios Mocking)
│   ├── login.test.js            # Login page API integration
│   ├── orders.test.js           # Order form submission tests
│   └── payments.test.js         # Payment form submission tests
├── mocks/                        # Mock data and utilities
├── run-all-tests.js             # Master test runner
└── README.md                    # This file
```

## 🧪 Test Categories

### API Tests (Backend)

#### 1. Merchant Authentication (`api/merchant.test.js`)
- **Positive Cases:**
  - ✓ Get merchant with valid API key
  - ✓ Merchant object has required fields

- **Negative Cases:**
  - ✗ Invalid endpoint returns 404
  - ✗ Malformed request handled

- **Edge Cases:**
  - ⚠ Multiple consecutive requests
  - ⚠ Request timeout handling

#### 2. Orders API (`api/orders.test.js`)
- **Positive Cases:**
  - ✓ Create order with valid data
  - ✓ Order has correct structure
  - ✓ Get order by public endpoint

- **Negative Cases:**
  - ✗ Create order without authentication
  - ✗ Create order with invalid amount
  - ✗ Create order with missing required fields
  - ✗ Get non-existent order
  - ✗ Invalid order ID format

- **Edge Cases:**
  - ⚠ Create order with maximum amount
  - ⚠ Create order with special characters
  - ⚠ Bulk order creation

#### 3. Payments API (`api/payments.test.js`)
- **Positive Cases:**
  - ✓ Create payment with UPI method
  - ✓ Create payment with card method
  - ✓ Payment object has correct status

- **Negative Cases:**
  - ✗ Create payment with invalid method
  - ✗ Create payment with invalid card number
  - ✗ Create payment with expired card
  - ✗ Create payment with invalid UPI ID
  - ✗ Create payment with missing amount

- **Edge Cases:**
  - ⚠ Create payment with zero amount
  - ⚠ Create payment with negative amount
  - ⚠ Concurrent payment requests

### Frontend Tests (Axios Mocking)

#### 1. Login Page (`frontend/login.test.js`)
- **Positive Cases:**
  - ✓ Successful merchant authentication
  - ✓ localStorage stores API key on login

- **Negative Cases:**
  - ✗ Invalid API key returns 401
  - ✗ Network error handling
  - ✗ Timeout error during login

- **Edge Cases:**
  - ⚠ Empty response handling
  - ⚠ Server error (500) handling
  - ⚠ Auto-logout on 401

#### 2. Order Form (`frontend/orders.test.js`)
- **Positive Cases:**
  - ✓ Create order successfully
  - ✓ Form validation - valid email
  - ✓ Loading state during request

- **Negative Cases:**
  - ✗ Missing required fields
  - ✗ Invalid email format
  - ✗ Negative amount rejected
  - ✗ API error shows user-friendly message

- **Edge Cases:**
  - ⚠ Very large amount
  - ⚠ Special characters in form fields
  - ⚠ Rapid form submission (debouncing)

#### 3. Payment Form (`frontend/payments.test.js`)
- **Positive Cases:**
  - ✓ UPI payment submission
  - ✓ Card payment submission
  - ✓ Payment status tracking

- **Negative Cases:**
  - ✗ Invalid UPI ID format
  - ✗ Invalid card number
  - ✗ Payment failure with message
  - ✗ Expired card

- **Edge Cases:**
  - ⚠ Zero amount payment
  - ⚠ Processing state during payment
  - ⚠ Concurrent payment attempts

## 🚀 Running Tests

### Prerequisites
```bash
# Install dependencies
cd backend && npm install
cd ../frontend && npm install
cd ..

# Install test dependencies globally
npm install -g axios
npm install -g axios-mock-adapter
```

### Run All Tests
```bash
# From root directory
node test/run-all-tests.js

# Or with environment variable
API_URL=http://localhost:8000 node test/run-all-tests.js
```

### Run Specific Test Suite
```bash
# API Tests
node test/api/merchant.test.js
node test/api/orders.test.js
node test/api/payments.test.js

# Frontend Tests
node test/frontend/login.test.js
node test/frontend/orders.test.js
node test/frontend/payments.test.js
```

### Run Tests with Docker
```bash
# Start all services
docker-compose up -d

# Wait for services to be ready
sleep 10

# Run tests
docker-compose exec backend npm test
docker-compose exec backend node /app/../test/run-all-tests.js
```

## 📊 Test Results Format

### Console Output Example
```
✓ Valid API Key
✗ Missing Fields
⚠ Rate Limiting

📊 Results: 2 passed, 1 failed, 1 warning
```

### Test Status Codes
- ✓ **PASSED** - Test passed all assertions
- ✗ **FAILED** - Test failed, needs fixing
- ⚠ **WARNING** - Edge case or potential issue
- ❌ **ERROR** - Test crashed or couldn't run

## 🔍 Test Breakdown by Type

### Positive Tests (Happy Path)
Tests that verify the system works correctly with valid inputs.

**Example: Valid Order Creation**
```javascript
POST /api/v1/orders
{
  "amount": 5000,
  "currency": "INR",
  "customer_email": "user@example.com"
}

Expected: 201 Created
Response: { "id": "order_123", "status": "created" }
```

### Negative Tests (Error Cases)
Tests that verify proper error handling with invalid inputs.

**Example: Missing Required Field**
```javascript
POST /api/v1/orders
{
  "currency": "INR"
  // Missing: amount, customer_email
}

Expected: 400 Bad Request
Response: { "message": "Amount is required" }
```

### Edge Case Tests
Tests that verify behavior at system boundaries.

**Example: Very Large Amount**
```javascript
POST /api/v1/orders
{
  "amount": 999999999999
}

Expected: Either accepted or rejected gracefully
Result: Server handles without crashing
```

## 🛠️ Mocking Strategy

### Axios Mock Adapter
Frontend tests use `axios-mock-adapter` to mock API responses:

```javascript
const mock = new MockAdapter(client);

// Mock successful response
mock.onGet('/test/merchant').reply(200, {
  id: 'merchant_123',
  email: 'merchant@example.com'
});

// Mock error response
mock.onPost('/orders').reply(400, {
  message: 'Invalid amount'
});

// Mock network error
mock.onGet('/test/merchant').networkError();

// Mock timeout
mock.onGet('/test/merchant').timeoutOnce();
```

### Benefits
- ✓ No real API calls needed for frontend tests
- ✓ Fast test execution
- ✓ Predictable responses
- ✓ Easy to test error scenarios
- ✓ No network dependency

## 📈 Coverage Goals

### Target Coverage
- **API Tests**: 100% endpoint coverage
- **Frontend Tests**: 100% component API integration
- **Error Cases**: 80%+ coverage
- **Edge Cases**: 50%+ coverage

### Coverage by Module

| Module | Positive | Negative | Edge | Total |
|--------|----------|----------|------|-------|
| Merchant Auth | 2 | 2 | 2 | 6 |
| Orders | 3 | 5 | 3 | 11 |
| Payments | 3 | 5 | 3 | 11 |
| Login Form | 2 | 3 | 3 | 8 |
| Order Form | 3 | 4 | 3 | 10 |
| Payment Form | 3 | 4 | 3 | 10 |
| **TOTAL** | **16** | **23** | **17** | **56** |

## ✅ Checklist Before Deployment

- [ ] All API tests passing
- [ ] All frontend tests passing
- [ ] No network errors in test output
- [ ] Error messages are user-friendly
- [ ] Loading states work correctly
- [ ] Form validation working
- [ ] Special characters handled safely
- [ ] Edge cases handled gracefully
- [ ] Concurrent requests working
- [ ] localStorage working in frontend

## 🐛 Debugging Failed Tests

### Step 1: Identify the failing test
```
✗ Create order with invalid amount
```

### Step 2: Check the test file
```bash
# Open the test file
cat test/api/orders.test.js | grep -A 20 "invalid amount"
```

### Step 3: Check the error message
```
Status: 200 (Expected: 400)
Error: Server should validate amount field
```

### Step 4: Reproduce the issue
```bash
# Make the same request manually
curl -X POST http://localhost:8000/api/v1/orders \
  -H "Content-Type: application/json" \
  -d '{"amount": -5000, "currency": "INR"}'
```

### Step 5: Fix the backend or test
- If backend issue: Fix validation in controller
- If test issue: Update test expectations

## 📝 Adding New Tests

### Template for new test
```javascript
test('✓ New feature test', async () => {
  console.log('TEST: Test description');

  // Setup
  const data = { /* ... */ };

  // Execute
  const response = await client.post('/api/v1/endpoint', data);

  // Verify
  if (response.status === 200 && response.data.success) {
    console.log('✓ PASSED: Success message\n');
    return true;
  } else {
    console.log('✗ FAILED: Failure message\n');
    return false;
  }
});
```

## 🔗 Integration with CI/CD

### GitHub Actions Example
```yaml
name: Test Suite
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: docker/setup-buildx-action@v1
      - run: docker-compose up -d
      - run: sleep 10
      - run: node test/run-all-tests.js
```

## 📞 Support

For issues with tests:
1. Check test output for specific error message
2. Ensure server is running on correct port (8000)
3. Verify API_URL environment variable
4. Check database connection
5. Review test logs in console

## 📄 License

Tests are part of Payment Gateway Project

---

**Last Updated**: January 4, 2026
**Version**: 1.0.0
