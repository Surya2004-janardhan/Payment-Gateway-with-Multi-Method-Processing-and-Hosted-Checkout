# Complete Browser Testing Guide - Payment Gateway

## 🔄 Login Flow & Redirect Logic

### Current Implementation
✅ **LoginPage** (`/login`)
- User enters API key
- POST to `/api/v1/test/merchant` (validates against database)
- On success: Store merchant data in localStorage
- **Redirect to: `/dashboard` (Dashboard)**

✅ **Dashboard** (`/dashboard`)
- Protected route (requires authentication)
- Shows merchant dashboard
- Create orders
- Navigation menu to Transactions
- Logout button

✅ **Protection:**
- Not authenticated → `/login`
- Authenticated at `/login` → redirects to `/dashboard`
- Page reload → checks localStorage, maintains session
- Try to access `/dashboard` without auth → redirects to `/login`

---

## 🌐 Step-by-Step Browser Testing

### TEST 1: Fresh Login & Redirect to Dashboard

**Objective:** Verify login redirects to dashboard with correct API key

**Steps:**
1. **Clear browser data:**
   - Press F12 (Developer Tools)
   - Go to Application tab
   - Clear localStorage
   - Refresh page

2. **Go to login page:**
   - URL: `http://localhost:3000`
   - You should be redirected to `/login`

3. **Enter credentials:**
   - Click API Key input field
   - Enter: `key_test_abc123` (test API key)
   - Click "Login" button

4. **Verify redirect:**
   - ✅ Redirects to `/dashboard`
   - ✅ Shows "Dashboard"
   - ✅ Shows merchant name (Test Merchant)
   - ✅ Shows email (test@example.com)
   - ✅ "Create Order" button visible

**Expected URL:** `http://localhost:3000/dashboard`

**Expected Content:**
```
Dashboard
Test Merchant
test@example.com

[Create Order] button visible

Total Orders: 0
Total Amount: ₹0
API Key: key_test_abc123...
```

---

### TEST 2: Session Persistence (Reload Page)

**Objective:** Verify session persists after page reload

**Steps:**
1. **After successful login (from TEST 1):**
   - You're on dashboard at `/dashboard`

2. **Refresh the page:**
   - Press F5 or Ctrl+R

3. **Verify persistence:**
   - ✅ Still on `/dashboard`
   - ✅ No redirect to login
   - ✅ Merchant data (Test Merchant, test@example.com) still visible
   - ✅ Session maintained

**Browser Console Check (F12):**
```javascript
// Open Console tab and run:
localStorage.getItem('merchantData')
// Should return: {"id":"550e8400...", "name":"Test Merchant", "email":"test@example.com", ...}

localStorage.getItem('apiKey')
// Should return: key_test_abc123
```

---

### TEST 3: Logout & Redirect to Login

**Objective:** Verify logout redirects to login

**Steps:**
1. **On dashboard (after login):**
   - Click "Logout" button in navigation

2. **Verify redirect:**
   - ✅ Redirects to `/login`
   - ✅ Login form shows
   - ✅ localStorage cleared

3. **Check localStorage:**
   - Open Console (F12)
   - Run: `localStorage.getItem('merchantData')`
   - Should return: `null`

---

### TEST 4: Accessing Protected Routes Without Login

**Objective:** Verify protected routes redirect to login

**Steps:**
1. **Clear localStorage:**
   - Press F12 → Application → Clear localStorage
   - Refresh page

2. **Try accessing home:**
   - URL: `http://localhost:3000/`
   - ✅ Redirects to `/login`

3. **Try accessing transactions:**
   - URL: `http://localhost:3000/transactions`
   - ✅ Redirects to `/login`

---

### TEST 5: Login Error (Invalid API Key)

**Objective:** Verify error handling for invalid credentials

**Steps:**
1. **Go to login page:**
   - `http://localhost:3000/login`

2. **Enter invalid API key:**
   - Click input field
   - Enter: `invalid_key_12345`
   - Click "Login"

3. **Verify error handling:**
   - ✅ Shows error message: "Invalid API key"
   - ✅ Stays on `/login` (no redirect)
   - ✅ localStorage NOT updated
   - ✅ Retry possible

**Error Message Expected:**
```
Invalid API key. Please try again.
```

---

### TEST 6: Login Error (Empty API Key)

**Objective:** Verify validation for empty field

**Steps:**
1. **On login page:**
   - `http://localhost:3000/login`

2. **Try submitting empty:**
   - Leave API key field empty
   - Click "Login" button

3. **Verify validation:**
   - ✅ Shows error message
   - ✅ Does not submit
   - ✅ Stays on `/login`

---

### TEST 7: Multiple Tab Session Sync

**Objective:** Verify session syncs across tabs

**Steps:**
1. **Open two browser tabs:**
   - Tab 1: `http://localhost:3000`
   - Tab 2: `http://localhost:3000`

2. **Login in Tab 1:**
   - Enter API key: `test_merchant_key_123`
   - Click Login
   - Redirects to dashboard

3. **Check Tab 2:**
   - Still on login page? 
   - Close and re-open Tab 2
   - ✅ Should show dashboard (localStorage shared)

---

### TEST 8: Check Developer Tools Network

**Objective:** Verify API calls and response

**Steps:**
1. **Open Developer Tools:**
   - Press F12
   - Go to Network tab

2. **Clear network log:**
   - Click clear button

3. **Perform login:**
   - Go to login page
   - Enter API key: `test_merchant_key_123`
   - Click Login

4. **Check network requests:**
   - ✅ Should see POST request to `localhost:8000/api/v1/merchant/auth`
   - ✅ Status: 201 Created
   - ✅ Response includes: id, name, email, api_key, status

**Network Tab Expected:**
```
POST http://localhost:8000/api/v1/merchant/auth
Status: 201
Response: {
  "id": "merchant_123",
  "name": "Test Merchant",
  "email": "merchant@test.com",
  "api_key": "test_merchant_key_123",
  "status": "active"
}
```

---

### TEST 9: Check Console for Errors

**Objective:** Verify no JavaScript errors

**Steps:**
1. **Open Console (F12):**
   - Go to Console tab

2. **Perform login:**
   - Enter API key
   - Click Login

3. **Check for errors:**
   - ✅ No red error messages
   - ✅ Only info/log messages
   - ✅ Redirect happens smoothly

---

### TEST 10: Performance Check (LoadTime)

**Objective:** Verify responsive UI

**Steps:**
1. **On login page:**
   - Open DevTools → Performance tab

2. **Record performance:**
   - Click Start recording
   - Click Login button
   - Wait for redirect
   - Stop recording

3. **Verify performance:**
   - ✅ API response < 1 second
   - ✅ Redirect < 500ms
   - ✅ Page load complete < 2 seconds

---

## 🐳 Docker Watch Mode (Auto-Rebuild)

### Setup Auto-Rebuild on File Changes

Instead of manual restart, use Docker's watch feature:

```bash
# Start Docker with watch mode
docker-compose watch
```

This automatically:
- ✅ Detects file changes
- ✅ Rebuilds services automatically
- ✅ Hot-reloads code
- ✅ No manual restart needed

### How to Use Docker Watch

**Terminal 1 - Docker Watch:**
```bash
cd c:\Users\chint\Desktop\GPP\Task-4
docker-compose watch
```

**Output will show:**
```
[container-name] Building...
[container-name] Built successfully
[container-name] Container updated
[container-name] Waiting for changes...
```

**Terminal 2 - Run Tests:**
```bash
cd c:\Users\chint\Desktop\GPP\Task-4\test
node run-all-tests.js
```

**Terminal 3 - View Services:**
```bash
# Check services are running
docker-compose ps

# View logs
docker-compose logs -f
```

---

## 📝 Testing Checklist - Browser

### Login Flow ✅
- [ ] Fresh login redirects to `/`
- [ ] Invalid key shows error
- [ ] Empty key shows error
- [ ] Session persists on reload
- [ ] Logout clears session
- [ ] Protected routes redirect to login

### Network Requests ✅
- [ ] POST `/api/v1/merchant/auth` returns 201
- [ ] Response contains merchant data
- [ ] API key stored in localStorage
- [ ] Merchant data stored in localStorage

### UI/UX ✅
- [ ] Login form displays correctly
- [ ] Dashboard displays after login
- [ ] Navigation menu appears
- [ ] Error messages display
- [ ] Loading state shows during request
- [ ] No JavaScript errors in console

### Performance ✅
- [ ] Login completes < 2 seconds
- [ ] API response < 1 second
- [ ] Page transition smooth
- [ ] No lag on interactions

---

## 🚀 Complete Testing Workflow

### Start Everything

**Step 1: Start Docker with Watch Mode**
```bash
cd c:\Users\chint\Desktop\GPP\Task-4
docker-compose watch
```

**Step 2: Open Browser**
```
http://localhost:3000
```

**Step 3: Test Login Flow**
1. Go to login page
2. Enter: `test_merchant_key_123`
3. Click Login
4. Verify redirect to `/`
5. Check localStorage in DevTools

**Step 4: Make Code Changes**
```bash
# In another terminal, edit a file
vim frontend/src/pages/LoginPage.jsx

# Docker watch automatically:
# - Detects change
# - Rebuilds frontend
# - Refreshes in browser
```

**Step 5: Run Tests**
```bash
cd test
node run-all-tests.js
```

---

## 🔧 Docker Commands for Development

```bash
# Start with watch mode (auto-rebuild on changes)
docker-compose watch

# View logs in real-time
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Rebuild all services
docker-compose build

# Stop all services
docker-compose down

# Stop and remove volumes (fresh start)
docker-compose down -v

# Rebuild and start fresh
docker-compose down -v && docker-compose build && docker-compose up -d
```

---

## 📊 Testing Summary

**Login Redirect:** ✅ `/login` → API call → `/` (HomePage)
**Session Persistence:** ✅ localStorage maintains session across reloads
**Protected Routes:** ✅ Unauthorized → `/login`
**Docker Watch:** ✅ Auto-rebuild on file changes
**Browser Testing:** ✅ 10 complete test scenarios provided

**All Ready for Development!**
