# 🚀 Quick Start - Real Payment Testing

## Current Status Check

**Your website is currently in DEMO MODE.**

To enable REAL payments, follow these steps:

---

## ⚡ Fast Setup (15 Minutes)

### Step 1: Check Current Setup
```bash
cd "C:\Users\ahmed\OneDrive\Desktop\project surveys"

# Check if .env file exists
if exist .env (
    echo .env file found!
) else (
    echo .env file NOT found! Creating from template...
    copy .env.example .env
)
```

### Step 2: Check Payment Gateway Files
```bash
# These files should exist:
dir services\paymentGateways\
# Should show:
# - index.js
# - jazzcash.js
# - easypaisa.js
```

### Step 3: Install Dependencies
```bash
npm install
```

### Step 4: Start MongoDB
```bash
# Option 1: If MongoDB is installed as service
net start MongoDB

# Option 2: If using mongod directly
mongod

# Option 3: MongoDB Atlas (cloud) - no local setup needed
# Just update MONGODB_URI in .env
```

### Step 5: Start Server
```bash
npm start
```

Expected output:
```
✅ MongoDB Connected Successfully
🚀 SurveyHub Server running on port 5000
⚠️  JazzCash credentials not configured. Running in demo mode.
⚠️  EasyPaisa credentials not configured. Running in demo mode.
```

---

## 🧪 Test Withdrawal Flow (Demo Mode)

### 1. Open Dashboard
```
http://localhost:5000/dashboard.html
```

### 2. Check Balance
Should show: **$136.60**

### 3. Click Quick Withdraw
Click: **"💚 Quick Withdraw to EasyPaisa"**

### 4. Fill Form
- EasyPaisa Number: `03001234567`
- Account Title: `Test User`
- Amount: `136.60` (auto-filled)

### 5. Submit
Click: **"Request Withdrawal"**

### 6. Check Admin Panel
```
http://localhost:5000/admin.html
```
- Go to Withdrawals section
- You'll see the pending withdrawal
- Click "Approve"

### 7. Result
- In **DEMO mode**: Shows success message (no real money)
- In **REAL mode**: Money sent to account! ✅

---

## 🔧 Enable Real Payments

### Option A: Sandbox Testing (Recommended)

1. **Get JazzCash Sandbox Credentials**
   - Visit: https://sandbox.jazzcash.com.pk/
   - Register merchant account
   - Get credentials (1-2 days)

2. **Get EasyPaisa Sandbox Credentials**
   - Visit: https://easypaisa.com.pk/merchant-services
   - Register merchant account
   - Get credentials (2-3 days)

3. **Update .env File**
   ```env
   JAZZCASH_ENV=sandbox
   JAZZCASH_MERCHANT_ID=MC00001
   JAZZCASH_PASSWORD=your_password
   JAZZCASH_API_KEY=your_api_key
   
   EASYPAISA_ENV=sandbox
   EASYPAISA_MERCHANT_ID=EP00001
   EASYPAISA_API_KEY=your_key
   EASYPAISA_SECRET=your_secret
   ```

4. **Restart Server**
   ```bash
   # Stop current server (Ctrl+C)
   npm start
   ```

5. **Test with Small Amount**
   - Request withdrawal: Rs. 100
   - Admin approve
   - Check sandbox dashboard for transaction

### Option B: Production (Real Money)

1. **Complete KYC** with JazzCash/EasyPaisa
2. **Get production credentials** (3-5 business days)
3. **Update .env**:
   ```env
   JAZZCASH_ENV=production
   EASYPAISA_ENV=production
   ```
4. **Test with Rs. 100-200 first**
5. **Verify money received** in real account
6. **Go live!** 🚀

---

## 📊 Current Files Status

### ✅ Already Created:
```
services/paymentGateways/
├── index.js              # Payment manager ✅
├── jazzcash.js           # JazzCash integration ✅
└── easypaisa.js          # EasyPaisa integration ✅

routes/
├── withdrawals.js        # User withdrawal API ✅
└── admin.withdrawals.js  # Admin approval API ✅

models/
└── Withdrawal.js         # Database model ✅

middleware/
└── auth.js              # Authentication ✅
```

### ⚙️ Already Configured:
- Backend API routes ✅
- Payment gateway services ✅
- Admin approval workflow ✅
- Database models ✅
- Error handling ✅

### ❓ What's Missing:
- **API Credentials** (you need to get from providers)
- **MongoDB running** (local or Atlas)
- **Testing** (you need to test the flow)

---

## 🎯 Quick Test Commands

### Check Server Health
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "status": "OK",
  "message": "SurveyHub Backend API is running",
  "timestamp": "2026-04-01T..."
}
```

### Check Payment Gateway Status
```bash
node test-payment-gateway.js
```

Expected output:
```
🧪 Payment Gateway Integration Test
✅ Test 1: Get Available Providers
✅ Test 2: Account Number Validation
✅ Test 3: Process Withdrawal (Demo Mode)
✅ All tests completed!
```

---

## 🐛 Common Issues

### Issue: MongoDB not connecting
**Solution:**
```bash
# Check if MongoDB is running
net start MongoDB

# Or use MongoDB Atlas (cloud)
# Update MONGODB_URI in .env
```

### Issue: Port 5000 already in use
**Solution:**
```bash
# Kill process on port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or change port in .env
PORT=5001
```

### Issue: .env file not found
**Solution:**
```bash
copy .env.example .env
```

### Issue: Credentials error
**Solution:**
- Check .env file has correct values
- Restart server after changing .env
- Check for typos in credentials

---

## 📞 Need Help?

### Documentation
- `REAL-PAYMENT-SETUP.md` - Complete setup guide
- `PAYMENT-SETUP.md` - Provider registration guide
- `PAYMENT-INTEGRATION-COMPLETE.md` - Integration summary

### Provider Support
- **JazzCash:** 111-717-717
- **EasyPaisa:** 042-111-003-003

---

## ✅ Checklist

Before going live with real money:

- [ ] MongoDB running
- [ ] Server starts without errors
- [ ] Dashboard shows balance
- [ ] Withdrawal form works
- [ ] Admin panel accessible
- [ ] Sandbox credentials obtained
- [ ] Test withdrawal in sandbox
- [ ] Money received in test account
- [ ] Production credentials obtained
- [ ] Test with small amount (Rs. 100)
- [ ] Verify all transactions
- [ ] Go live! 🚀

---

**Ready to start?** Run: `npm start` and open `http://localhost:5000/dashboard.html`

**Last Updated:** April 1, 2026
