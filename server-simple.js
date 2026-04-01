const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Simple in-memory "database" (for testing without MongoDB)
const users = [];
const surveys = [
    {
        _id: '1',
        title: 'Consumer Shopping Habits Survey',
        description: 'Share your shopping preferences and habits',
        reward: 150,
        duration: '10 mins',
        category: 'Shopping',
        questions: [
            {
                question: 'How often do you shop online?',
                options: ['Daily', 'Weekly', 'Monthly', 'Rarely']
            },
            {
                question: 'What is your preferred payment method?',
                options: ['Credit Card', 'Debit Card', 'JazzCash/EasyPaisa', 'Cash on Delivery']
            },
            {
                question: 'Which platform do you use most?',
                options: ['Daraz', 'Amazon', 'AliExpress', 'Local Stores']
            }
        ]
    },
    {
        _id: '2',
        title: 'Mobile App Usage Survey',
        description: 'Tell us about your mobile app preferences',
        reward: 200,
        duration: '15 mins',
        category: 'Technology',
        questions: [
            {
                question: 'How many hours daily do you spend on mobile apps?',
                options: ['1-2 hours', '3-4 hours', '5-6 hours', '7+ hours']
            },
            {
                question: 'Which category of apps do you use most?',
                options: ['Social Media', 'Gaming', 'Shopping', 'Productivity']
            }
        ]
    },
    {
        _id: '3',
        title: 'Food Delivery Experience Survey',
        description: 'Rate your food delivery experiences',
        reward: 100,
        duration: '8 mins',
        category: 'Food',
        questions: [
            {
                question: 'How often do you order food online?',
                options: ['Daily', '2-3 times/week', 'Once a week', 'Rarely']
            },
            {
                question: 'Which service do you prefer?',
                options: ['FoodPanda', 'Cheetay', 'Direct Restaurant', 'Other']
            }
        ]
    },
    {
        _id: '4',
        title: 'Entertainment Preferences Survey',
        description: 'Share your entertainment choices',
        reward: 250,
        duration: '12 mins',
        category: 'Entertainment',
        questions: [
            {
                question: 'What content do you watch most?',
                options: ['Movies', 'TV Shows', 'YouTube', 'Sports']
            },
            {
                question: 'Which streaming service do you use?',
                options: ['Netflix', 'YouTube Premium', 'Disney+', 'None']
            }
        ]
    }
];
const earnings = [];
const withdrawals = [];

const JWT_SECRET = 'surveyhub_secret_key_2026';
const app = express();

// Middleware
app.use(cors({
    origin: ['http://localhost:5500', 'http://127.0.0.1:5500', 'http://localhost:3000', 'http://localhost:5000', 'http://127.0.0.1:5000'],
    credentials: true
}));
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
    const { name, email, password, country } = req.body;
    
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
        return res.status(400).json({ success: false, message: 'Email already registered' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
        _id: String(users.length + 1),
        name,
        email,
        password: hashedPassword,
        country,
        balance: 100, // Welcome bonus
        createdAt: new Date()
    };
    
    users.push(user);
    
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({
        success: true,
        message: 'Registration successful! Welcome bonus: Rs. 100',
        token,
        user: { id: user._id, name: user.name, email: user.email, balance: user.balance }
    });
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    
    const user = users.find(u => u.email === email);
    if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({
        success: true,
        message: 'Login successful',
        token,
        user: { id: user._id, name: user.name, email: user.email, balance: user.balance }
    });
});

app.get('/api/auth/me', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ success: false, message: 'No token' });
    }
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = users.find(u => u._id === decoded.userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        
        res.json({
            success: true,
            user: { id: user._id, name: user.name, email: user.email, balance: user.balance, country: user.country }
        });
    } catch (err) {
        res.status(401).json({ success: false, message: 'Invalid token' });
    }
});

// Survey Routes
app.get('/api/surveys', (req, res) => {
    res.json({ success: true, surveys });
});

app.get('/api/surveys/:id', (req, res) => {
    const survey = surveys.find(s => s._id === req.params.id);
    if (!survey) {
        return res.status(404).json({ success: false, message: 'Survey not found' });
    }
    res.json({ success: true, survey });
});

app.post('/api/surveys/:id/submit', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = users.find(u => u._id === decoded.userId);
        const survey = surveys.find(s => s._id === req.params.id);
        
        if (!user || !survey) {
            return res.status(404).json({ success: false, message: 'Not found' });
        }
        
        user.balance += survey.reward;
        earnings.push({
            _id: String(earnings.length + 1),
            userId: user._id,
            surveyId: survey._id,
            surveyTitle: survey.title,
            amount: survey.reward,
            type: 'survey',
            createdAt: new Date()
        });
        
        res.json({
            success: true,
            message: 'Survey submitted successfully!',
            reward: survey.reward,
            newBalance: user.balance
        });
    } catch (err) {
        res.status(401).json({ success: false, message: 'Invalid token' });
    }
});

// Wallet Routes
app.get('/api/wallet', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = users.find(u => u._id === decoded.userId);
        
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        
        const userEarnings = earnings.filter(e => e.userId === user._id);
        const totalEarned = userEarnings.reduce((sum, e) => sum + e.amount, 0);
        
        res.json({
            success: true,
            balance: user.balance,
            totalEarned,
            pending: 0
        });
    } catch (err) {
        res.status(401).json({ success: false, message: 'Invalid token' });
    }
});

app.get('/api/wallet/earnings', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const userEarnings = earnings.filter(e => e.userId === decoded.userId);
        
        res.json({ success: true, earnings: userEarnings });
    } catch (err) {
        res.status(401).json({ success: false, message: 'Invalid token' });
    }
});

// Withdrawal Routes
app.get('/api/withdrawals/methods', (req, res) => {
    res.json({
        success: true,
        methods: [
            { id: 'jazzcash', name: 'JazzCash', icon: '📱', minAmount: 500, fee: 0 },
            { id: 'easypaisa', name: 'EasyPaisa', icon: '💚', minAmount: 500, fee: 0 },
            { id: 'paypal', name: 'PayPal', icon: '🅿️', minAmount: 1500, fee: 0 },
            { id: 'bank', name: 'Bank Transfer', icon: '🏦', minAmount: 5000, fee: 0 }
        ]
    });
});

app.post('/api/withdrawals', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = users.find(u => u._id === decoded.userId);
        const { method, accountNumber, amount } = req.body;
        
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        
        if (user.balance < amount) {
            return res.status(400).json({ success: false, message: 'Insufficient balance' });
        }
        
        const minAmounts = { jazzcash: 500, easypaisa: 500, paypal: 1500, bank: 5000 };
        if (amount < minAmounts[method]) {
            return res.status(400).json({ 
                success: false, 
                message: `Minimum withdrawal for ${method} is Rs. ${minAmounts[method]}` 
            });
        }
        
        user.balance -= amount;
        
        const withdrawal = {
            _id: String(withdrawals.length + 1),
            userId: user._id,
            method,
            accountNumber,
            amount,
            status: 'pending',
            createdAt: new Date()
        };
        
        withdrawals.push(withdrawal);
        
        res.json({
            success: true,
            message: 'Withdrawal request submitted successfully!',
            withdrawal
        });
    } catch (err) {
        res.status(401).json({ success: false, message: 'Invalid token' });
    }
});

app.get('/api/withdrawals', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const userWithdrawals = withdrawals.filter(w => w.userId === decoded.userId);
        
        res.json({ success: true, withdrawals: userWithdrawals });
    } catch (err) {
        res.status(401).json({ success: false, message: 'Invalid token' });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'SurveyHub API (Simple Mode) is running',
        timestamp: new Date().toISOString()
    });
});

// Serve frontend
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log('🚀 SurveyHub Server running on port ' + PORT);
    console.log('📊 Mode: Simple (No MongoDB required)');
    console.log('🌐 Open: http://localhost:' + PORT);
    console.log('💡 Note: Data resets when server restarts');
});
