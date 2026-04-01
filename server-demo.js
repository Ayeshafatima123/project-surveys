// Simple Server for Demo (No MongoDB Required)
const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'surveyhub_demo_secret_2026';

// In-memory database (for demo purposes)
const db = {
    users: [],
    surveys: [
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
            description: "Share your preferences with digital payment methods.",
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
    ],
    earnings: [],
    withdrawals: []
};

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
    const { firstName, lastName, email, password, country } = req.body;
    
    // Check if user exists
    const existingUser = db.users.find(u => u.email === email);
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
        wallet: { balance: 0, totalEarnings: 0, pendingAmount: 0, rewardPoints: 0 },
        stats: { surveysCompleted: 0, referrals: 0 },
        referralCode: 'REF' + Math.random().toString(36).substr(2, 6).toUpperCase(),
        createdAt: new Date()
    };
    
    db.users.push(user);
    
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '30d' });
    
    res.json({
        success: true,
        message: 'Account created successfully!',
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
    
    const user = db.users.find(u => u.email === email);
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
        const user = db.users.find(u => u.id === decoded.id);
        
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
        count: db.surveys.length,
        surveys: db.surveys
    });
});

app.post('/api/surveys/:id/start', (req, res) => {
    const survey = db.surveys.find(s => s._id === req.params.id);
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
    const survey = db.surveys.find(s => s._id === req.params.id);
    if (!survey) {
        return res.status(404).json({ success: false, message: 'Survey not found' });
    }
    
    res.json({
        success: true,
        message: 'Survey submitted successfully! Reward credited to your wallet.',
        reward: survey.reward
    });
});

// Wallet Routes
app.get('/api/wallet', (req, res) => {
    // Demo user wallet
    res.json({
        success: true,
        wallet: {
            balance: 1250,
            totalEarnings: 3500,
            pendingAmount: 200,
            rewardPoints: 350
        }
    });
});

app.get('/api/wallet/earnings', (req, res) => {
    res.json({
        success: true,
        earnings: [
            { _id: '1', type: 'survey-completion', amount: 150, description: 'Completed: Consumer Shopping Survey', createdAt: new Date() },
            { _id: '2', type: 'survey-completion', amount: 200, description: 'Completed: Mobile App Study', createdAt: new Date(Date.now() - 86400000) },
            { _id: '3', type: 'referral-bonus', amount: 50, description: 'Referral bonus', createdAt: new Date(Date.now() - 172800000) }
        ]
    });
});

app.post('/api/wallet/claim-bonus', (req, res) => {
    res.json({
        success: true,
        message: 'Daily bonus claimed successfully!',
        bonus: { amount: 10, points: 1 }
    });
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
                minAmount: 500,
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
                minAmount: 500,
                maxAmount: 50000,
                processingFee: 0.02,
                processingTime: '24-48 hours',
                available: true,
                fields: [
                    { name: 'accountNumber', label: 'EasyPaisa Number', type: 'tel' },
                    { name: 'accountTitle', label: 'Account Title', type: 'text' }
                ]
            },
            {
                id: 'paypal',
                name: 'PayPal',
                icon: '🅿️',
                minAmount: 1500,
                maxAmount: 100000,
                processingFee: 0.034,
                processingTime: '3-5 business days',
                available: true,
                fields: [
                    { name: 'accountNumber', label: 'PayPal Email', type: 'email' },
                    { name: 'accountTitle', label: 'PayPal Account Name', type: 'text' }
                ]
            }
        ]
    });
});

app.post('/api/withdrawals', (req, res) => {
    const { amount, paymentMethod, paymentDetails } = req.body;
    
    res.json({
        success: true,
        message: 'Withdrawal request submitted successfully!',
        withdrawal: {
            amount,
            paymentMethod,
            processingFee: amount * 0.02,
            netAmount: amount * 0.98,
            status: 'pending',
            estimatedProcessing: '24-48 hours'
        }
    });
});

// User Routes
app.get('/api/users/profile', (req, res) => {
    res.json({
        success: true,
        profile: {
            firstName: 'Demo',
            lastName: 'User',
            email: 'demo@surveyhub.com',
            country: 'PK',
            wallet: { balance: 1250, totalEarnings: 3500, pendingAmount: 200, rewardPoints: 350 },
            stats: { surveysCompleted: 15, referrals: 5 }
        }
    });
});

app.get('/api/users/stats', (req, res) => {
    res.json({
        success: true,
        stats: {
            surveysCompleted: 15,
            totalEarnings: 3500,
            currentBalance: 1250,
            rewardPoints: 350,
            referrals: 5
        }
    });
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'SurveyHub API is running',
        timestamp: new Date().toISOString()
    });
});

// Start server
app.listen(PORT, () => {
    console.log('🚀 SurveyHub Server running on http://localhost:' + PORT);
    console.log('📊 Demo Mode (No MongoDB required)');
    console.log('🌐 Open http://localhost:' + PORT + ' in your browser');
    console.log('🔧 API: http://localhost:' + PORT + '/api/health');
});
