# 🚀 Real Payment Setup Guide - SurveyHub

Complete guide to enable **REAL MONEY** withdrawals via JazzCash and EasyPaisa.

---

## ⚠️ Important: Demo vs Real

**Current Status:** Your website is in **DEMO MODE**
- ✅ Balance shows correctly
- ✅ Withdrawal form works
- ❌ **NO real money is transferred**
- ❌ Data only saved in browser localStorage

**After this setup:**
- ✅ Real money will be sent to user accounts
- ✅ Transactions tracked in database
- ✅ Admin can approve/reject withdrawals
- ✅ Payment gateway API calls enabled

---

## 📋 Step-by-Step Setup

### Step 1: Get JazzCash Merchant Account

#### 1.1 Register for Sandbox (Testing)
```
1. Visit: https://sandbox.jazzcash.com.pk/
2. Click "Register Merchant"
3. Fill in:
   - Business Name: SurveyHub
   - Business Type: Technology/Services
   - Email: your-email@example.com
   - Phone: your-phone-number
4. Verify email
5. Complete KYC with CNIC
```

#### 1.2 Get Production Credentials (For Real Money)
```
1. Visit nearest JazzCash office OR
2. Call: 111-717-717
3. Request Merchant Account for:
   - Business: Online Survey Platform
   - Type: Payout/Disbursement
   - Expected monthly volume: (your estimate)
4. Submit documents:
   - CNIC copy
   - Business registration (if company)
   - Bank account details
5. Wait 3-5 business days
6. Receive credentials:
   - Merchant ID (e.g., MC12345)
   - API Key
   - Password
```

---

### Step 2: Get EasyPaisa Merchant Account

#### 2.1 Register Online
```
1. Visit: https://easypaisa.com.pk/merchant-services
2. Click "Become a Merchant"
3. Fill application form
4. Submit required documents
```

#### 2.2 Required Documents
- CNIC copy (attested)
- Business registration certificate
- Bank account statement
- NTN certificate (if company)
- Letterhead with company stamp

#### 2.3 Contact for Fast Processing
```
Email: merchant.support@easypaisa.com.pk
Phone: 042-111-003-003
Visit: Telenor Microfinance Bank, Lahore
```

---

### Step 3: Configure Environment Variables

#### 3.1 Create .env File
```bash
# In your project root, create .env file
cd "C:\Users\ahmed\OneDrive\Desktop\project surveys"
copy .env.example .env
```

#### 3.2 Add Your Credentials
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/surveyhub

# JWT Secret (CHANGE THIS!)
JWT_SECRET=your-super-secret-key-change-this-now-12345

# ===========================================
# JAZZCASH - SANDBOX (Testing)
# ===========================================
JAZZCASH_ENV=sandbox
JAZZCASH_MERCHANT_ID=MC00001
JAZZCASH_PASSWORD=your_jazzcash_password_here
JAZZCASH_API_KEY=your_jazzcash_api_key_here

# ===========================================
# EASYPAISA - SANDBOX (Testing)
# ===========================================
EASYPAISA_ENV=sandbox
EASYPAISA_MERCHANT_ID=your_easypaisa_merchant_id
EASYPAISA_API_KEY=your_easypaisa_api_key
EASYPAISA_SECRET=your_easypaisa_secret

# ===========================================
# FOR PRODUCTION (After approval)
# ===========================================
# Change these when going live:
# JAZZCASH_ENV=production
# EASYPAISA_ENV=production
```

---

### Step 4: Install Required Packages

```bash
cd "C:\Users\ahmed\OneDrive\Desktop\project surveys"
npm install axios crypto dotenv
```

---

### Step 5: Start Backend Server

```bash
# Start MongoDB first (if not running)
# Then start the server
npm start
```

You should see:
```
✅ MongoDB Connected Successfully
🚀 SurveyHub Server running on port 5000
📱 JazzCash: Demo mode active (or "Connected to sandbox")
💚 EasyPaisa: Demo mode active (or "Connected to sandbox")
```

---

### Step 6: Test Real Withdrawal Flow

#### 6.1 Create Test User Account
1. Open: http://localhost:5000/join.html
2. Register with real phone number
3. Login to dashboard

#### 6.2 Complete Some Surveys
1. Take 2-3 surveys
2. Balance should increase

#### 6.3 Request Withdrawal
1. Click "💚 Quick Withdraw to EasyPaisa"
2. Enter **REAL** EasyPaisa number: `03XXXXXXXXX`
3. Enter account title (must match CNIC)
4. Enter amount (min Rs. 1,200)
5. Submit

#### 6.4 Admin Approval
1. Open: http://localhost:5000/admin.html
2. Login as admin
3. Go to Withdrawals section
4. Click "Approve" on pending withdrawal
5. **Real money will be sent!** (if production credentials)

---

## 🔧 Backend Integration (Already Done)

The following files are already configured for real payments:

### Payment Gateway Services
```
services/paymentGateways/
├── index.js           # Main payment manager ✅
├── jazzcash.js        # JazzCash API integration ✅
└── easypaisa.js       # EasyPaisa API integration ✅
```

### Backend Routes
```
routes/
├── withdrawals.js          # User withdrawal requests ✅
└── admin.withdrawals.js    # Admin approval with real API calls ✅
```

### How It Works:

**In Demo Mode (no credentials):**
```javascript
// Simulates payment - no real money
return {
    success: true,
    transactionId: 'EP-DEMO-12345',
    status: 'completed',
    demo: true
};
```

**In Real Mode (with credentials):**
```javascript
// Calls REAL JazzCash/EasyPaisa API
const response = await axios.post(
    'https://merchant.jazzcash.com.pk/apis/v1/disbursement',
    {
        merchantid: 'MC12345',
        amount: 5000,
        sendtoaccountnumber: '03001234567',
        // ... more fields
    }
);
// REAL MONEY SENT! ✅
```

---

## 🧪 Testing Checklist

### Sandbox Testing (Recommended First)
- [ ] JazzCash sandbox credentials configured
- [ ] EasyPaisa sandbox credentials configured
- [ ] Test withdrawal request (Rs. 100)
- [ ] Admin approves withdrawal
- [ ] Check sandbox dashboard for transaction
- [ ] Verify transaction status

### Production Testing (Small Amounts First)
- [ ] Switch to production credentials
- [ ] Test with Rs. 100-200 first
- [ ] Verify money received in real account
- [ ] Check transaction fees
- [ ] Verify transaction ID in dashboard
- [ ] Test with different amounts

---

## 💰 Transaction Fees

| Provider | Fee | Cap | Example |
|----------|-----|-----|---------|
| JazzCash | 2% | Rs. 500 | Rs. 5000 → Rs. 100 fee |
| EasyPaisa | 2% | Rs. 500 | Rs. 5000 → Rs. 100 fee |
| PayPal | 3.4% | None | Rs. 5000 → Rs. 170 fee |
| Bank Transfer | 1% | Rs. 500 | Rs. 5000 → Rs. 50 fee |

**User receives:** Amount - Fee

---

## 🔐 Security Best Practices

### 1. Protect API Keys
```env
# NEVER commit .env to Git
# Add to .gitignore:
.env
```

### 2. Use HTTPS in Production
```javascript
// server.js - Add HTTPS for production
const https = require('https');
const fs = require('fs');

const options = {
  key: fs.readFileSync('key.pem'),
  cert: fs.readFileSync('cert.pem')
};

https.createServer(options, app).listen(443);
```

### 3. Admin Authentication
```javascript
// Already implemented in middleware/auth.js
// Ensure admin routes require authentication
```

### 4. Rate Limiting
```javascript
// Add rate limiting to prevent abuse
const rateLimit = require('express-rate-limit');

const withdrawalLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 3 // limit each IP to 3 withdrawal requests per day
});

app.use('/api/withdrawals', withdrawalLimiter);
```

---

## 📊 Monitoring & Logs

### Check Transaction Status
```bash
# Admin can check status via API
curl http://localhost:5000/api/admin/withdrawals/ID/status \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

### View Logs
```javascript
// Server logs show all transactions
console.log('📱 [JazzCash] Payment processed:', result);
console.log('💚 [EasyPaisa] Payment processed:', result);
```

### Database Records
All withdrawals are saved in MongoDB:
```javascript
// Collection: withdrawals
{
  _id: "...",
  user: ObjectId("..."),
  amount: 5000,
  paymentMethod: "easypaisa",
  paymentDetails: {
    accountNumber: "03001234567",
    accountTitle: "Ahmed Khan"
  },
  status: "completed",
  transactionId: "EP123456789",
  processingFee: 100,
  netAmount: 4900,
  createdAt: ISODate("..."),
  completedAt: ISODate("...")
}
```

---

## 🐛 Troubleshooting

### Issue: "Credentials not configured"
**Solution:** Check .env file exists and has all values

### Issue: "Invalid account number"
**Solution:** Ensure format is `03XXXXXXXXX` (11 digits)

### Issue: "Insufficient merchant balance"
**Solution:** Add funds to JazzCash/EasyPaisa merchant account

### Issue: "Transaction failed"
**Solution:** 
1. Check gateway status endpoint
2. Verify account number is correct
3. Check merchant account has funds
4. Contact provider support with transaction ID

### Issue: "Money deducted but not received"
**Solution:**
1. Check transaction status in admin panel
2. Verify transaction ID with provider
3. Contact support with proof
4. Auto-refund will happen if transaction failed

---

## 📞 Provider Support Contacts

### JazzCash
- **Sandbox Support:** sandbox-support@jazzcash.com.pk
- **Merchant Support:** merchant.support@jazzcash.com.pk
- **Phone:** 111-717-717
- **Portal:** https://sandbox.jazzcash.com.pk/

### EasyPaisa
- **Merchant Support:** merchant.support@easypaisa.com.pk
- **Phone:** 042-111-003-003
- **Portal:** https://easypaisa.com.pk/merchant-services

---

## ✅ Go-Live Checklist

Before going live with real money:

- [ ] Sandbox testing completed successfully
- [ ] Production merchant accounts approved
- [ ] All credentials in .env (production)
- [ ] HTTPS enabled on server
- [ ] Admin authentication working
- [ ] Database backups configured
- [ ] Error monitoring setup
- [ ] Test withdrawal with small amount (Rs. 100)
- [ ] Verify money received in test account
- [ ] Update JAZZCASH_ENV=production
- [ ] Update EASYPAISA_ENV=production
- [ ] Monitor first 10-20 transactions closely

---

## 🎯 Next Steps

1. **Get sandbox credentials** (1-2 days)
2. **Test in sandbox** (1 week)
3. **Apply for production** (3-5 days)
4. **Test with small amounts** (1 week)
5. **Go live!** 🚀

---

**Questions?** Check the API documentation or contact support.

**Last Updated:** April 2026
