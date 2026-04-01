# SurveyHub - Real Earning Survey Platform

A full-stack web application for earning money through online surveys with real payment integration (JazzCash, EasyPaisa, PayPal).

## Features

### User Features
- 🔐 User Authentication (Register/Login with JWT)
- 📋 Browse and Complete Surveys
- 💰 Real-time Wallet Balance
- 💸 Withdraw Earnings (JazzCash, EasyPaisa, PayPal, Bank Transfer)
- 📊 Earnings History & Statistics
- 🎁 Daily Login Bonus
- 👥 Referral Program
- 📱 Mobile Responsive Design

### Admin Features (Coming Soon)
- Survey Management
- Withdrawal Approval
- User Management
- Analytics Dashboard

## Tech Stack

### Frontend
- HTML5, CSS3, JavaScript (ES6+)
- Google Fonts (Poppins)
- Responsive Design

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- Bcrypt for Password Hashing

### Payment Methods
- JazzCash (Pakistan)
- EasyPaisa (Pakistan)
- PayPal (International)
- Bank Transfer

## Prerequisites

Before running this project, make sure you have:

- [Node.js](https://nodejs.org/) (v14 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) (v4.4 or higher)

## Installation

### 1. Clone or Download the Project

```bash
cd "C:\Users\ahmed\OneDrive\Desktop\project surveys"
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start MongoDB

**Windows:**
```bash
# If MongoDB is installed as a service, it should start automatically
# Otherwise, start it manually:
mongod
```

**Mac/Linux:**
```bash
sudo systemctl start mongod
```

### 4. Configure Environment Variables

Edit the `.env` file and update the following:

```env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/surveyhub

# JWT Secret (Change this!)
JWT_SECRET=your_super_secret_key_change_this_in_production

# Frontend URL
FRONTEND_URL=http://localhost:5500
```

### 5. Seed Database with Sample Surveys

```bash
npm run seed
```

This will create 8 sample surveys in the database.

### 6. Start the Server

```bash
# Production
npm start

# Development (with auto-reload)
npm run dev
```

The server will start on `http://localhost:5000`

### 7. Open the Application

Open your browser and navigate to:
- **Frontend:** `http://localhost:5500` (Use Live Server in VS Code)
- **Backend API:** `http://localhost:5000`

## Project Structure

```
project surveys/
├── models/              # Database models
│   ├── User.js
│   ├── Survey.js
│   ├── Earning.js
│   ├── Withdrawal.js
│   └── SurveyResponse.js
├── routes/              # API routes
│   ├── auth.js
│   ├── surveys.js
│   ├── wallet.js
│   ├── withdrawals.js
│   └── users.js
├── middleware/          # Custom middleware
│   └── auth.js
├── scripts/             # Utility scripts
│   └── seedData.js
├── api.js               # Frontend API integration
├── server.js            # Main server file
├── .env                 # Environment variables
├── package.json
├── index.html           # Landing page
├── login.html           # Login page
├── join.html            # Registration page
├── dashboard.html       # User dashboard
├── styles.css           # Styles
└── script.js            # Frontend JavaScript
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/updateprofile` - Update profile

### Surveys
- `GET /api/surveys` - Get all surveys
- `GET /api/surveys/:id` - Get single survey
- `POST /api/surveys/:id/start` - Start a survey
- `POST /api/surveys/:id/submit` - Submit survey
- `GET /api/surveys/user/my-surveys` - Get user's surveys

### Wallet
- `GET /api/wallet` - Get wallet balance
- `GET /api/wallet/earnings` - Get earnings history
- `GET /api/wallet/stats` - Get wallet statistics
- `POST /api/wallet/claim-bonus` - Claim daily bonus

### Withdrawals
- `GET /api/withdrawals` - Get withdrawal history
- `GET /api/withdrawals/methods` - Get payment methods
- `POST /api/withdrawals` - Create withdrawal request
- `POST /api/withdrawals/:id/cancel` - Cancel withdrawal

### Users
- `GET /api/users/profile` - Get user profile
- `GET /api/users/stats` - Get user statistics
- `GET /api/users/referrals` - Get referrals
- `POST /api/users/payment-methods` - Add payment method
- `DELETE /api/users/payment-methods/:id` - Remove payment method

## Usage Guide

### 1. Register an Account

1. Go to `join.html`
2. Fill in your details
3. Use a valid email format
4. Password must have 8+ characters, 1 uppercase, 1 number

### 2. Complete Surveys

1. Login to your account
2. Browse available surveys
3. Click "Start Survey"
4. Answer all questions
5. Submit and earn rewards

### 3. Withdraw Earnings

**Minimum Withdrawal Amounts:**
- JazzCash: Rs. 500
- EasyPaisa: Rs. 500
- PayPal: Rs. 1,500
- Bank Transfer: Rs. 5,000

**Steps:**
1. Go to Wallet section
2. Click "Withdraw"
3. Select payment method
4. Enter account details
5. Submit request

### 4. Earn Referral Bonus

1. Share your referral code
2. Earn Rs. 50 for each successful referral
3. Track referrals in your profile

## Default Test Accounts

After seeding, you can create test accounts:

**Test User 1:**
- Email: test1@example.com
- Password: Test1234
- Country: Pakistan

**Test User 2:**
- Email: test2@example.com
- Password: Test1234
- Country: United States

## Troubleshooting

### MongoDB Connection Error

```
Error: connect ECONNREFUSED 127.0.0.1:27017
```

**Solution:** Make sure MongoDB is running:
```bash
mongod --dbpath "C:\data\db"
```

### Port Already in Use

```
Error: listen EADDRINUSE: address already in use :::5000
```

**Solution:** Change the port in `.env`:
```env
PORT=5001
```

### CORS Error

If you get CORS errors, make sure the frontend URL in `.env` matches your actual frontend URL.

## Security Notes

- Change `JWT_SECRET` in production
- Use HTTPS in production
- Never commit `.env` file to GitHub
- Implement rate limiting for production
- Add email verification for new users

## Future Enhancements

- [ ] Email verification
- [ ] Password reset functionality
- [ ] Admin dashboard
- [ ] Survey quality scoring
- [ ] Automated payout processing
- [ ] Email notifications
- [ ] Two-factor authentication
- [ ] Survey completion certificates
- [ ] Leaderboard system
- [ ] Mobile app (React Native)

## License

This project is licensed under the ISC License.

## Support

For issues and questions:
- Create an issue on GitHub
- Email: support@surveyhub.com

## Credits

Developed by SurveyHub Team © 2016-2026

---

**Happy Earning! 💰**
