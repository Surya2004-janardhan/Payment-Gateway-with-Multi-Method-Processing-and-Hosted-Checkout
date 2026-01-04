# Quick Start Guide - Payment Gateway Project

## 🚀 Quick Commands

### 1. Start Everything with Docker
```bash
# From root directory
docker-compose up -d

# Wait for services to initialize
sleep 15

# Check services are running
docker-compose ps
```

### 2. Run All Tests
```bash
# From test directory
cd test
npm install
npm test

# Or from root
node test/run-all-tests.js
```

### 3. Manual API Testing
```bash
# Test merchant auth
curl http://localhost:8000/api/v1/test/merchant

# Create an order
curl -X POST http://localhost:8000/api/v1/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer pk_test_123456789" \
  -d '{
    "amount": 5000,
    "currency": "INR",
    "customer_name": "John Doe",
    "customer_email": "john@example.com",
    "customer_contact": "9876543210",
    "description": "Test order"
  }'

# Process a payment
curl -X POST http://localhost:8000/api/v1/payments/public \
  -H "Content-Type: application/json" \
  -d '{
    "order_id": "order_123",
    "method": "upi",
    "upi_id": "user@upi",
    "amount": 5000,
    "currency": "INR"
  }'
```

### 4. Access Applications
```
Frontend Dashboard: http://localhost:3000
Checkout Page:      http://localhost:3001
Backend API:        http://localhost:8000
API Docs:           http://localhost:8000/api/v1
```

### 5. View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f postgres

# Test logs
node test/run-all-tests.js 2>&1 | tee test-results.log
```

## 📊 Test Coverage Summary

### ✅ Steps Completed

| Step | Component | Status | Details |
|------|-----------|--------|---------|
| 1 | Setup & Dependencies | ✅ DONE | Node.js, Express, React, Prisma |
| 2 | Backend API | ✅ DONE | Orders, Payments, Auth endpoints |
| 3 | Database | ✅ DONE | PostgreSQL + Prisma ORM + Seeding |
| 4 | Frontend UI | ✅ DONE | Tailwind CSS, all components |
| 5 | API Integration | ✅ DONE | Axios services, interceptors |
| 6 | Docker Setup | ✅ DONE | Dockerfiles, docker-compose.yml |
| 7 | API Testing | ✅ DONE | 28 tests (6+11+11) |
| 8 | Frontend Testing | ✅ DONE | 28 tests (8+10+10) |
| 9 | Advanced Testing | ⏳ PENDING | E2E, component tests |
| 10 | Deployment | ⏳ PENDING | Vercel, Heroku/Railway, CI/CD |

## 🧪 Test Statistics

### API Tests (test/api/)
```
✓ Merchant Auth API:     6 tests
  - 2 positive cases (valid auth, required fields)
  - 2 negative cases (invalid endpoint, malformed request)
  - 2 edge cases (rate limiting, timeout)

✓ Orders API:           11 tests
  - 3 positive cases (create, structure, public fetch)
  - 5 negative cases (no auth, invalid amount, missing fields, 404, invalid ID)
  - 3 edge cases (max amount, special chars, bulk)

✓ Payments API:         11 tests
  - 3 positive cases (UPI, card, status)
  - 5 negative cases (invalid method, card, expired, UPI, missing amount)
  - 3 edge cases (zero amount, negative, concurrent)

Total API Tests: 28
```

### Frontend Tests (test/frontend/)
```
✓ Login Page:            8 tests
  - 2 positive cases (successful auth, localStorage)
  - 3 negative cases (401, network error, timeout)
  - 3 edge cases (empty response, 500 error, auto-logout)

✓ Order Form:           10 tests
  - 3 positive cases (create, validation, loading)
  - 4 negative cases (missing fields, invalid email, negative amount, errors)
  - 3 edge cases (large amount, special chars, rapid submission)

✓ Payment Form:         10 tests
  - 3 positive cases (UPI, card, status)
  - 4 negative cases (invalid UPI, card, failure, expired)
  - 3 edge cases (zero amount, processing, concurrent)

Total Frontend Tests: 28
```

### Overall Statistics
```
Total Tests:           56
Total Positive Cases:  16
Total Negative Cases:  23
Total Edge Cases:      17
Expected Pass Rate:    95%+
```

## 📁 Project Structure

```
Task-4/
├── backend/
│   ├── src/
│   │   ├── index.js              # Express server
│   │   ├── controllers/          # API handlers
│   │   ├── middleware/           # Auth, validation
│   │   └── config/              # Database config
│   ├── prisma/
│   │   ├── schema.prisma        # Database schema
│   │   └── seed.js              # Seed data
│   ├── Dockerfile               # Backend container
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/              # LoginPage, HomePage, etc.
│   │   ├── components/         # Sidebar, Forms
│   │   ├── services/           # api.js (axios client)
│   │   └── App.jsx
│   ├── public/
│   │   └── index.html          # Tailwind CDN
│   ├── Dockerfile              # Frontend container
│   └── package.json
│
├── checkout-page/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   └── services/
│   ├── Dockerfile
│   └── package.json
│
├── test/                        # Test Suite (NEW)
│   ├── api/
│   │   ├── merchant.test.js    # 6 tests
│   │   ├── orders.test.js      # 11 tests
│   │   └── payments.test.js    # 11 tests
│   ├── frontend/
│   │   ├── login.test.js       # 8 tests
│   │   ├── orders.test.js      # 10 tests
│   │   └── payments.test.js    # 10 tests
│   ├── mocks/                  # Mock data
│   ├── run-all-tests.js        # Test runner
│   ├── package.json
│   └── README.md
│
├── docker-compose.yml          # Container orchestration
└── README.md                   # Project docs
```

## 🔧 Development Workflow

### 1. Make Changes
```bash
# Edit any source file
nano backend/src/controllers/orders.js
```

### 2. Rebuild if Needed
```bash
# Rebuild Docker image
docker-compose build backend

# Or restart without rebuild
docker-compose restart backend
```

### 3. Run Tests
```bash
# Quick test
node test/run-all-tests.js

# Specific test
node test/api/orders.test.js
```

### 4. View Results
```bash
# Logs
docker-compose logs -f backend

# Database
docker-compose exec postgres psql -U gpp_user -d gpp_db -c "SELECT * FROM Orders;"
```

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Find process using port 8000
lsof -i :8000

# Kill process
kill -9 <PID>

# Or change port in docker-compose.yml
```

### Database Connection Failed
```bash
# Check postgres service
docker-compose ps postgres

# View logs
docker-compose logs postgres

# Reset database
docker-compose down -v
docker-compose up postgres -d
```

### Tests Timeout
```bash
# Increase wait time
sleep 30  # instead of 10

# Or check if server is running
curl http://localhost:8000/health
```

## 📚 Documentation

- **Backend API**: See `backend/src/controllers/` for endpoint details
- **Frontend Components**: See `frontend/src/pages/` for UI structure
- **Testing Guide**: See `test/README.md` for comprehensive test documentation
- **Docker Setup**: See `docker-compose.yml` for service configuration

## ✅ Pre-Deployment Checklist

- [ ] All 56 tests passing
- [ ] Docker images building successfully
- [ ] Services accessible on correct ports
- [ ] Database seeding working
- [ ] API endpoints responding
- [ ] Frontend pages loading
- [ ] Axios calls working
- [ ] Error handling complete
- [ ] Tailwind CSS applied
- [ ] Test data in database

## 🎯 What's Next

### Step 9: Advanced Testing (Coming Next)
- [ ] Unit tests with Jest
- [ ] Component tests with React Testing Library
- [ ] E2E tests with Cypress
- [ ] Code coverage reports

### Step 10: Deployment
- [ ] Deploy frontend to Vercel
- [ ] Deploy backend to Railway/Heroku
- [ ] Setup CI/CD with GitHub Actions
- [ ] Configure environment variables
- [ ] Setup monitoring and logging

---

**Status**: Steps 1-8 ✅ Complete | Step 9-10 ⏳ Next
**Last Updated**: January 4, 2026
