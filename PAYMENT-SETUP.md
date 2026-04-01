# Payment Gateway Integration Guide

Complete setup guide for **JazzCash** and **EasyPaisa** payment gateway integration.

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [JazzCash Setup](#jazzcash-setup)
4. [EasyPaisa Setup](#easypaisa-setup)
5. [Configuration](#configuration)
6. [Testing](#testing)
7. [Production Deployment](#production-deployment)
8. [API Reference](#api-reference)
9. [Troubleshooting](#troubleshooting)

---

## Overview

This SurveyHub application now supports **automated withdrawals** through:

| Provider | Region | Processing Time | Fee |
|----------|--------|-----------------|-----|
| 📱 JazzCash | Pakistan | 24-48 hours | 2% |
| 💚 EasyPaisa | Pakistan | 24-48 hours | 2% |
| 🅿️ PayPal | International | 3-5 days | 3.4% |
| 🏦 Bank Transfer | All | 3-7 days | 1% |

### Features

✅ **Automated Payouts** - Direct transfer to user accounts  
✅ **Demo Mode** - Test without real money  
✅ **Transaction Tracking** - Real-time status updates  
✅ **Admin Dashboard** - Approve/reject withdrawals  
✅ **Auto-validation** - Phone number format checks  
✅ **Error Handling** - Graceful failure with refunds  

---

## Prerequisites

### Required Software

- Node.js v14+ installed
- MongoDB running
- npm packages installed

### Install Dependencies

```bash
npm install axios crypto dotenv
```

### Environment Setup

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Generate a secure JWT secret:
```bash
# Windows PowerShell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 65 -Maximum 90 }))

# Or use any online generator
```

---

## JazzCash Setup

### Step 1: Register for Sandbox Account

1. Visit: https://sandbox.jazzcash.com.pk/
2. Click **"Register Merchant"**
3. Fill in business details:
   - Business Name: SurveyHub
   - Business Type: Technology/Services
   - Contact Email: your email
   - Contact Phone: your phone

4. Verify email and complete KYC

### Step 2: Get API Credentials

After approval, you'll receive:
- **Merchant ID** (e.g., `MC12345`)
- **API Key** (long string)
- **Password** (temporary, change it)

### Step 3: Configure Sandbox

1. Login to JazzCash Merchant Portal
2. Navigate to **API Settings**
3. Note down:
   - Merchant ID
   - API Key
   - Set IP Whitelist: `localhost` (for testing)

### Step 4: Update .env File

```env
JAZZCASH_ENV=sandbox
JAZZCASH_MERCHANT_ID=MC12345
JAZZCASH_PASSWORD=your_password
JAZZCASH_API_KEY=your_api_key
```

### Step 5: Test Connection

```bash
npm start
```

Look for: `📱 JazzCash: Demo mode active` or `📱 JazzCash: Connected to sandbox`

---

## EasyPaisa Setup

### Step 1: Register Merchant Account

1. Visit: https://easypaisa.com.pk/merchant-services
2. Click **"Become a Merchant"**
3. Submit required documents:
   - CNIC copy
   - Business registration
   - Bank account details

### Step 2: API Access Request

1. Login to Merchant Dashboard
2. Go to **Developer > API Access**
3. Request API credentials:
   - Purpose: Salary/Payout disbursement
   - Expected monthly volume

### Step 3: Get Credentials

After approval (2-3 business days):
- **Merchant ID**
- **API Key**
- **Secret Key**

### Step 4: Configure Sandbox

```env
EASYPAISA_ENV=sandbox
EASYPAISA_MERCHANT_ID=EP12345
EASYPAISA_API_KEY=your_api_key
EASYPAISA_SECRET=your_secret
```

### Step 5: Test Integration

```bash
npm start
```

Look for: `💚 EasyPaisa: Demo mode active` or `💚 EasyPaisa: Connected to sandbox`

---

## Configuration

### Environment Variables

```env
# JazzCash
JAZZCASH_ENV=sandbox              # 'sandbox' or 'production'
JAZZCASH_MERCHANT_ID=MC12345
JAZZCASH_PASSWORD=your_password
JAZZCASH_API_KEY=your_api_key

# EasyPaisa
EASYPAISA_ENV=sandbox             # 'sandbox' or 'production'
EASYPAISA_MERCHANT_ID=EP12345
EASYPAISA_API_KEY=your_api_key
EASYPAISA_SECRET=your_secret
```

### Demo Mode

If credentials are not set, the system runs in **demo mode**:
- ✅ No real money transferred
- ✅ 95% simulated success rate
- ✅ Perfect for development/testing

### Withdrawal Limits

| Method | Min | Max | Daily Limit |
|--------|-----|-----|-------------|
| JazzCash | Rs. 1,200 | Rs. 50,000 | Rs. 200,000 |
| EasyPaisa | Rs. 1,200 | Rs. 50,000 | Rs. 200,000 |
| PayPal | Rs. 1,500 | Rs. 100,000 | Rs. 500,000 |
| Bank Transfer | Rs. 5,000 | Rs. 200,000 | Rs. 1,000,000 |

---

## Testing

### Test User Accounts

Create test users in your database:

```javascript
// Test JazzCash withdrawal
{
  phone: "03001234567",
  name: "Test User JazzCash",
  country: "PK"
}

// Test EasyPaisa withdrawal
{
  phone: "03211234567",
  name: "Test User EasyPaisa",
  country: "PK"
}
```

### Test Scenarios

1. **Successful Withdrawal**
   - Amount: Rs. 5,000
   - Method: JazzCash
   - Expected: Status = `completed` (demo)

2. **Failed Withdrawal**
   - Use invalid phone: `12345`
   - Expected: Status = `rejected`, refund processed

3. **Insufficient Balance**
   - Amount: > wallet balance
   - Expected: Error message

### Admin Approval Flow

1. User submits withdrawal request
2. Admin receives notification
3. Admin clicks **Approve**
4. System calls payment gateway API
5. Transaction ID stored
6. User notified

### Test API Endpoints

```bash
# Get withdrawal methods
curl http://localhost:5000/api/withdrawals/methods \
  -H "Authorization: Bearer YOUR_TOKEN"

# Create withdrawal
curl -X POST http://localhost:5000/api/withdrawals \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 5000,
    "paymentMethod": "jazzcash",
    "paymentDetails": {
      "accountNumber": "03001234567",
      "accountTitle": "Test User"
    }
  }'

# Admin: Approve withdrawal
curl -X POST http://localhost:5000/api/admin/withdrawals/ID/approve \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

---

## Production Deployment

### Before Going Live

1. ✅ Complete KYC with both providers
2. ✅ Test all withdrawal scenarios
3. ✅ Set up monitoring/alerts
4. ✅ Configure production credentials
5. ✅ Update environment variables:

```env
JAZZCASH_ENV=production
EASYPAISA_ENV=production
```

### Security Checklist

- [ ] API keys stored in environment variables
- [ ] HTTPS enabled on server
- [ ] Admin authentication working
- [ ] Rate limiting configured
- [ ] Transaction logs enabled
- [ ] Backup payment method available

### Monitoring

Set up alerts for:
- Failed transactions > 5/hour
- Pending withdrawals > 24 hours
- Low merchant balance
- API errors

---

## API Reference

### User Endpoints

#### Get Withdrawal Methods
```
GET /api/withdrawals/methods
Authorization: Bearer <token>
```

#### Create Withdrawal
```
POST /api/withdrawals
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 5000,
  "paymentMethod": "jazzcash",
  "paymentDetails": {
    "accountNumber": "03001234567",
    "accountTitle": "Ahmed Khan"
  }
}
```

#### Get Withdrawal History
```
GET /api/withdrawals?status=pending&limit=10
Authorization: Bearer <token>
```

#### Cancel Withdrawal
```
POST /api/withdrawals/:id/cancel
Authorization: Bearer <token>
```

### Admin Endpoints

#### Get All Withdrawals
```
GET /api/admin/withdrawals?status=pending&page=1&limit=50
Authorization: Bearer <admin_token>
```

#### Approve Withdrawal
```
POST /api/admin/withdrawals/:id/approve
Authorization: Bearer <admin_token>
```

#### Reject Withdrawal
```
POST /api/admin/withdrawals/:id/reject
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "reason": "Invalid account number"
}
```

#### Check Gateway Status
```
GET /api/admin/withdrawals/:id/status
Authorization: Bearer <admin_token>
```

#### Get Statistics
```
GET /api/admin/withdrawals/stats/summary
Authorization: Bearer <admin_token>
```

---

## Troubleshooting

### Common Issues

#### ❌ "Invalid account number format"
**Solution:** Ensure phone number is in format `03XXXXXXXXX` (11 digits)

#### ❌ "Payment gateway error: Authentication failed"
**Solution:** Check API credentials in `.env` file

#### ❌ "Insufficient balance in merchant account"
**Solution:** Add funds to JazzCash/EasyPaisa merchant account

#### ❌ "Withdrawal stuck in processing"
**Solution:** 
1. Check gateway status: `GET /api/admin/withdrawals/:id/status`
2. Contact provider support with transaction ID

#### ❌ "Demo mode active" warning
**Solution:** This is normal if no credentials are set. Add credentials to `.env` for real payments.

### Provider Support

**JazzCash Merchant Support**
- Email: merchant.support@jazzcash.com.pk
- Phone: 111-717-717
- Hours: 9 AM - 6 PM PKT

**EasyPaisa Merchant Support**
- Email: support@easypaisa.com.pk
- Phone: 042-111-003-003
- Hours: 24/7

### Logs

Check server logs for detailed error messages:
```bash
# View recent errors
tail -f logs/error.log | grep -i "payment\|withdrawal"
```

---

## File Structure

```
project surveys/
├── services/
│   └── paymentGateways/
│       ├── index.js          # Main payment service
│       ├── jazzcash.js       # JazzCash integration
│       └── easypaisa.js      # EasyPaisa integration
├── routes/
│   ├── withdrawals.js        # User withdrawal routes
│   └── admin.withdrawals.js  # Admin withdrawal routes
├── models/
│   └── Withdrawal.js         # Withdrawal schema
├── .env.example              # Environment template
└── PAYMENT-SETUP.md          # This guide
```

---

## Next Steps

1. ✅ Set up sandbox accounts
2. ✅ Configure `.env` file
3. ✅ Test with demo mode
4. ✅ Complete KYC verification
5. ✅ Test with real credentials (small amounts)
6. ✅ Deploy to production
7. ✅ Monitor and optimize

---

**Questions?** Check the API documentation or contact support.

**Last Updated:** April 2026
