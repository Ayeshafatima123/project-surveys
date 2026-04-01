// Full Backend Server with File-based Database
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const https = require('https');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'surveyhub_real_secret_2026';

// JazzCash API Configuration (Sandbox for testing, Production for real)
const JAZZCASH_CONFIG = {
    sandbox: {
        baseUrl: 'https://sandbox.jazzcash.com.pk',
        merchantId: 'MC00001',
        password: 'demo_password',
        apiKey: 'demo_api_key'
    },
    production: {
        baseUrl: 'https://payments.jazzcash.com.pk',
        merchantId: process.env.JAZZCASH_MERCHANT_ID || '',
        password: process.env.JAZZCASH_PASSWORD || '',
        apiKey: process.env.JAZZCASH_API_KEY || ''
    }
};

// EasyPaisa API Configuration
const EASYPAISA_CONFIG = {
    sandbox: {
        baseUrl: 'https://sandbox.easypaisa.com.pk',
        storeId: 'TEST001',
        apiKey: 'test_api_key'
    },
    production: {
        baseUrl: 'https://easypaisa.com.pk',
        storeId: process.env.EASYPAISA_STORE_ID || '',
        apiKey: process.env.EASYPAISA_API_KEY || ''
    }
};

// Use production mode for real payments
const PAYMENT_MODE = 'production'; // Change to 'sandbox' for testing

// Data file paths
const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const SURVEYS_FILE = path.join(DATA_DIR, 'surveys.json');
const WITHDRAWALS_FILE = path.join(DATA_DIR, 'withdrawals.json');
const EARNINGS_FILE = path.join(DATA_DIR, 'earnings.json');

// Create data directory if not exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR);
}

// Load data from file
function loadData(file, defaultData = []) {
 
    try {
        if (fs.existsSync(file)) {
            return JSON.parse(fs.readFileSync(file, 'utf8'));
        }
    } catch (error) {
        console.error('Error loading', file, error);
    }
    return defaultData;
}

// Save data to file
function saveData(file, data) {
    try {
        fs.writeFileSync(file, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('Error saving', file, error);
        return false;
    }
}

// Initialize data files
let users = loadData(USERS_FILE, []);
let surveys = loadData(SURVEYS_FILE, [
    {
        _id: '1',
        title: "Consumer Shopping Habits Survey",
        description: "Help us understand your online shopping preferences and habits.",
        reward: 150,
        estimatedTime: 10,
        category: "market-research",
        isFeatured: true,
        questions: [
            { questionText: "How often do you shop online?", questionType: "single-choice", options: ["Daily", "Weekly", "Monthly", "Rarely"] },
            { questionText: "Which platforms do you use most?", questionType: "multiple-choice", options: ["Amazon", "eBay", "Daraz", "AliExpress"] },
            { questionText: "What's your average monthly spending?", questionType: "single-choice", options: ["Under Rs. 1000", "Rs. 1000-5000", "Rs. 5000-10000", "Over Rs. 10000"] }
        ]
    },
    {
        _id: '2',
        title: "Mobile App Usage Study",
        description: "Share insights about your daily mobile app usage.",
        reward: 200,
        estimatedTime: 15,
        category: "technology",
        isFeatured: true,
        questions: [
            { questionText: "How many hours daily on mobile apps?", questionType: "single-choice", options: ["<1hr", "1-3hrs", "3-5hrs", "5+hrs"] },
            { questionText: "Most used app category?", questionType: "single-choice", options: ["Social Media", "Games", "Productivity", "Entertainment"] }
        ]
    },
    {
        _id: '3',
        title: "Food Delivery Services Feedback",
        description: "Tell us about your food delivery experiences.",
        reward: 100,
        estimatedTime: 8,
        category: "customer-satisfaction",
        isFeatured: false,
        questions: [
            { questionText: "Which food delivery apps do you use?", questionType: "multiple-choice", options: ["FoodPanda", "Uber Eats", "DoorDash", "Other"] }
        ]
    },
    {
        _id: '4',
        title: "Digital Payment Preferences",
        description: "Share your preferences with digital payment methods in Pakistan.",
        reward: 250,
        estimatedTime: 12,
        category: "finance",
        isFeatured: true,
        questions: [
            { questionText: "Which digital payment methods do you use?", questionType: "multiple-choice", options: ["JazzCash", "EasyPaisa", "Bank Transfer", "PayPal", "Cash"] }
        ]
    },
    {
        _id: '5',
        title: "Streaming Services Survey",
        description: "Tell us about your video and music streaming habits.",
        reward: 180,
        estimatedTime: 10,
        category: "lifestyle",
        isFeatured: false,
        questions: []
    },
    {
        _id: '6',
        title: "Health & Wellness Habits",
        description: "Share your health and wellness routines.",
        reward: 300,
        estimatedTime: 20,
        category: "healthcare",
        isFeatured: true,
        questions: []
    }
]);
let withdrawals = loadData(WITHDRAWALS_FILE, []);
let earnings = loadData(EARNINGS_FILE, []);

// Save initial surveys
saveData(SURVEYS_FILE, surveys);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
    const { firstName, lastName, email, password, country } = req.body;
    
    // Check if user exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
        return res.status(400).json({ success: false, message: 'Email already registered' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
        id: Date.now().toString(),
        firstName,
        lastName,
        email,
        password: hashedPassword,
        country,
        wallet: { balance: 50, totalEarnings: 50, pendingAmount: 0, rewardPoints: 5 }, // Signup bonus
        stats: { surveysCompleted: 0, referrals: 0 },
        referralCode: 'REF' + Math.random().toString(36).substr(2, 6).toUpperCase(),
        createdAt: new Date().toISOString()
    };
    
    users.push(user);
    saveData(USERS_FILE, users);
    
    // Add signup bonus earning
    earnings.push({
        id: 'E' + Date.now(),
        userId: user.id,
        type: 'signup-bonus',
        amount: 50,
        description: 'Signup bonus',
        status: 'credited',
        createdAt: new Date().toISOString()
    });
    saveData(EARNINGS_FILE, earnings);
    
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '30d' });
    
    res.json({
        success: true,
        message: 'Account created successfully! Rs. 50 bonus credited.',
        token,
        user: {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            country: user.country,
            wallet: user.wallet,
            referralCode: user.referralCode
        }
    });
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    
    const user = users.find(u => u.email === email);
    if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '30d' });
    
    res.json({
        success: true,
        message: `Welcome back, ${user.firstName}!`,
        token,
        user: {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            country: user.country,
            wallet: user.wallet,
            stats: user.stats,
            referralCode: user.referralCode
        }
    });
});

app.get('/api/auth/me', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ success: false, message: 'Not authorized' });
    }
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = users.find(u => u.id === decoded.id);
        
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        
        res.json({
            success: true,
            user: {
                id: user.id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                country: user.country,
                wallet: user.wallet,
                stats: user.stats,
                referralCode: user.referralCode
            }
        });
    } catch (error) {
        res.status(401).json({ success: false, message: 'Invalid token' });
    }
});

// Survey Routes
app.get('/api/surveys', (req, res) => {
    res.json({
        success: true,
        count: surveys.length,
        surveys: surveys
    });
});

app.post('/api/surveys/:id/start', (req, res) => {
    const survey = surveys.find(s => s._id === req.params.id);
    if (!survey) {
        return res.status(404).json({ success: false, message: 'Survey not found' });
    }
    
    res.json({
        success: true,
        response: {
            surveyId: survey._id,
            title: survey.title,
            questions: survey.questions,
            estimatedTime: survey.estimatedTime,
            reward: survey.reward
        }
    });
});

app.post('/api/surveys/:id/submit', (req, res) => {
    const survey = surveys.find(s => s._id === req.params.id);
    if (!survey) {
        return res.status(404).json({ success: false, message: 'Survey not found' });
    }
    
    // Get user from token
    const token = req.headers.authorization?.split(' ')[1];
    let userId = null;
    if (token) {
        try {
            const decoded = jwt.verify(token, JWT_SECRET);
            userId = decoded.id;
        } catch (e) {}
    }
    
    // Add earnings
    if (userId) {
        const user = users.find(u => u.id === userId);
        if (user) {
            user.wallet.balance += survey.reward;
            user.wallet.totalEarnings += survey.reward;
            user.wallet.rewardPoints += Math.floor(survey.reward / 10);
            user.stats.surveysCompleted = (user.stats.surveysCompleted || 0) + 1;
            saveData(USERS_FILE, users);
        }
        
        // Add earning record
        earnings.push({
            id: 'E' + Date.now(),
            userId: userId,
            type: 'survey-completion',
            amount: survey.reward,
            description: `Completed: ${survey.title}`,
            status: 'credited',
            createdAt: new Date().toISOString()
        });
        saveData(EARNINGS_FILE, earnings);
    }
    
    res.json({
        success: true,
        message: 'Survey submitted successfully! Reward credited to your wallet.',
        reward: survey.reward
    });
});

// Wallet Routes
app.get('/api/wallet', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.json({
            success: true,
            wallet: { balance: 1250, totalEarnings: 3500, pendingAmount: 200, rewardPoints: 350 }
        });
    }
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = users.find(u => u.id === decoded.id);
        
        if (user) {
            res.json({
                success: true,
                wallet: user.wallet
            });
        } else {
            res.json({
                success: true,
                wallet: { balance: 0, totalEarnings: 0, pendingAmount: 0, rewardPoints: 0 }
            });
        }
    } catch (error) {
        res.json({
            success: true,
            wallet: { balance: 0, totalEarnings: 0, pendingAmount: 0, rewardPoints: 0 }
        });
    }
});

app.get('/api/wallet/earnings', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    let userId = null;
    
    if (token) {
        try {
            const decoded = jwt.verify(token, JWT_SECRET);
            userId = decoded.id;
        } catch (e) {}
    }
    
    let userEarnings = earnings;
    if (userId) {
        userEarnings = earnings.filter(e => e.userId === userId);
    }
    
    res.json({
        success: true,
        earnings: userEarnings.slice(0, 50)
    });
});

app.post('/api/wallet/claim-bonus', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ success: false, message: 'Not authorized' });
    }
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = users.find(u => u.id === decoded.id);
        
        if (user) {
            user.wallet.balance += 10;
            user.wallet.totalEarnings += 10;
            user.wallet.rewardPoints += 1;
            saveData(USERS_FILE, users);
            
            earnings.push({
                id: 'E' + Date.now(),
                userId: user.id,
                type: 'daily-bonus',
                amount: 10,
                description: 'Daily login bonus',
                status: 'credited',
                createdAt: new Date().toISOString()
            });
            saveData(EARNINGS_FILE, earnings);
        }
        
        res.json({
            success: true,
            message: 'Daily bonus claimed successfully!',
            bonus: { amount: 10, points: 1 }
        });
    } catch (error) {
        res.status(401).json({ success: false, message: 'Invalid token' });
    }
});

// Withdrawal Routes
app.get('/api/withdrawals/methods', (req, res) => {
    res.json({
        success: true,
        methods: [
            {
                id: 'jazzcash',
                name: 'JazzCash',
                icon: '📱',
                minAmount: 1000,
                maxAmount: 50000,
                processingFee: 0.02,
                processingTime: '24-48 hours',
                available: true,
                fields: [
                    { name: 'accountNumber', label: 'JazzCash Number', type: 'tel' },
                    { name: 'accountTitle', label: 'Account Title', type: 'text' }
                ]
            },
            {
                id: 'easypaisa',
                name: 'EasyPaisa',
                icon: '💚',
                minAmount: 1000,
                maxAmount: 50000,
                processingFee: 0.02,
                processingTime: '24-48 hours',
                available: true,
                fields: [
                    { name: 'accountNumber', label: 'EasyPaisa Number', type: 'tel' },
                    { name: 'accountTheck itle', label: 'Account Title', type: 'text' }
                ]
            },
            {
                id: 'paypal',
                name: 'PayPal',
                icon: '🅿️',
                minAmount: 3000,
                maxAmount: 100000,
                processingFee: 0.034,
                processingTime: '3-5 business days',
                available: true,
                fields: [
                    { name: 'accountNumber', label: 'PayPal Email', type: 'email' },
                    { name: 'accountTitle', label: 'PayPal Account Name', type: 'text' }
                ]
            },
            {
                id: 'bank-transfer',
                name: 'Bank Transfer',
                icon: '🏦',
                minAmount: 10000,
                maxAmount: 200000,
                processingFee: 0.01,
                processingTime: '3-7 business days',
                available: true,
                fields: [
                    { name: 'accountNumber', label: 'Account Number', type: 'text' },
                    { name: 'accountTitle', label: 'Account Title', type: 'text' },
                    { name: 'bankName', label: 'Bank Name', type: 'text' }
                ]
            }
        ]
    });
});

app.get('/api/withdrawals', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    let userId = null;
    
    if (token) {
        try {
            const decoded = jwt.verify(token, JWT_SECRET);
            userId = decoded.id;
        } catch (e) {}
    }
    
    let userWithdrawals = withdrawals;
    if (userId) {
        userWithdrawals = withdrawals.filter(w => w.userId === userId);
    }
    
    res.json({
        success: true,
        withdrawals: userWithdrawals
    });
});

app.post('/api/withdrawals', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ success: false, message: 'Not authorized' });
    }
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = users.find(u => u.id === decoded.id);
        
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        
        const { amount, paymentMethod, paymentDetails } = req.body;
        
        // Check minimum - INCREASED AMOUNTS (Professional Levels)
        const minAmounts = { jazzcash: 1000, easypaisa: 1000, paypal: 3000, 'bank-transfer': 10000 };
        if (amount < minAmounts[paymentMethod]) {
            return res.status(400).json({ 
                success: false, 
                message: `Minimum withdrawal for ${paymentMethod} is Rs. ${minAmounts[paymentMethod]}` 
            });
        }
        
        // Check balance
        if (amount > user.wallet.balance) {
            return res.status(400).json({ success: false, message: 'Insufficient balance' });
        }
        
        // Deduct balance
        user.wallet.balance -= amount;
        user.wallet.pendingAmount += amount;
        saveData(USERS_FILE, users);
        
        // Create withdrawal
        const withdrawal = {
            id: 'W' + Date.now(),
            userId: user.id,
            userName: `${user.firstName} ${user.lastName}`,
            amount,
            paymentMethod,
            accountNumber: paymentDetails.accountNumber,
            accountTitle: paymentDetails.accountTitle,
            bankName: paymentDetails.bankName,
            processingFee: amount * 0.02,
            netAmount: amount * 0.98,
            status: 'pending',
            createdAt: new Date().toISOString()
        };
        
        withdrawals.push(withdrawal);
        saveData(WITHDRAWALS_FILE, withdrawals);
        
        res.json({
            success: true,
            message: 'Withdrawal request submitted successfully!',
            withdrawal: {
                id: withdrawal.id,
                amount: withdrawal.amount,
                paymentMethod: withdrawal.paymentMethod,
                processingFee: withdrawal.processingFee,
                netAmount: withdrawal.netAmount,
                status: withdrawal.status,
                estimatedProcessing: withdrawal.processingTime
            },
            remainingBalance: user.wallet.balance
        });
    } catch (error) {
        res.status(401).json({ success: false, message: 'Invalid token' });
    }
});

// Admin Routes
app.get('/api/admin/stats', (req, res) => {
    res.json({
        success: true,
        stats: {
            totalUsers: users.length,
            totalPaid: users.reduce((sum, u) => sum + (u.wallet?.totalEarnings || 0), 0),
            pendingWithdrawals: withdrawals.filter(w => w.status === 'pending').length,
            activeSurveys: surveys.length
        }
    });
});

app.get('/api/admin/users', (req, res) => {
    res.json({
        success: true,
        users: users.map(u => ({
            id: u.id,
            firstName: u.firstName,
            lastName: u.lastName,
            email: u.email,
            country: u.country,
            wallet: u.wallet,
            stats: u.stats,
            joinedAt: u.createdAt
        }))
    });
});

app.get('/api/admin/withdrawals', (req, res) => {
    res.json({
        success: true,
        withdrawals: withdrawals
    });
});

app.post('/api/admin/withdrawals/:id/approve', (req, res) => {
    const withdrawal = withdrawals.find(w => w.id === req.params.id);
    if (!withdrawal) {
        return res.status(404).json({ success: false, message: 'Withdrawal not found' });
    }
    
    withdrawal.status = 'approved';
    withdrawal.processedAt = new Date().toISOString();
    
    const user = users.find(u => u.id === withdrawal.userId);
    if (user) {
        user.wallet.pendingAmount -= withdrawal.amount;
        user.stats.totalWithdrawals = (user.stats.totalWithdrawals || 0) + 1;
        saveData(USERS_FILE, users);
    }
    
    saveData(WITHDRAWALS_FILE, withdrawals);
    
    res.json({ success: true, message: 'Withdrawal approved' });
});

app.post('/api/admin/withdrawals/:id/reject', (req, res) => {
    const withdrawal = withdrawals.find(w => w.id === req.params.id);
    if (!withdrawal) {
        return res.status(404).json({ success: false, message: 'Withdrawal not found' });
    }
    
    withdrawal.status = 'rejected';
    withdrawal.rejectedReason = 'Rejected by admin';
    
    const user = users.find(u => u.id === withdrawal.userId);
    if (user) {
        user.wallet.pendingAmount -= withdrawal.amount;
        user.wallet.balance += withdrawal.amount; // Refund
        saveData(USERS_FILE, users);
    }
    
    saveData(WITHDRAWALS_FILE, withdrawals);
    
    res.json({ success: true, message: 'Withdrawal rejected' });
});

app.post('/api/admin/surveys', (req, res) => {
    const newSurvey = {
        _id: Date.now().toString(),
        ...req.body,
        questions: [],
        createdAt: new Date().toISOString()
    };
    
    surveys.push(newSurvey);
    saveData(SURVEYS_FILE, surveys);
    
    res.json({ success: true, survey: newSurvey });
});

app.delete('/api/admin/surveys/:id', (req, res) => {
    surveys = surveys.filter(s => s._id !== req.params.id);
    saveData(SURVEYS_FILE, surveys);
    
    res.json({ success: true, message: 'Survey deleted' });
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'SurveyHub Backend API is running',
        timestamp: new Date().toISOString(),
        data: {
            users: users.length,
            surveys: surveys.length,
            withdrawals: withdrawals.length,
            earnings: earnings.length
        }
    });
});

// Start server
app.listen(PORT, () => {
    console.log('🚀 SurveyHub Backend Server running!');
    console.log('📊 Server: http://localhost:' + PORT);
    console.log('🌐 Website: http://localhost:' + PORT);
    console.log('🔧 Admin Panel: http://localhost:' + PORT + '/admin.html');
    console.log('📁 Data Directory: ' + DATA_DIR);
    console.log('✅ API Health: http://localhost:' + PORT + '/api/health');
});
