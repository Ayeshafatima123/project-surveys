const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { generateToken, protect, asyncHandler, validateEmail, validatePassword } = require('../middleware/auth');

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', asyncHandler(async (req, res) => {
    const { firstName, lastName, email, phone, country, password, confirmPassword, referralCode } = req.body;

    // Validation
    if (!firstName || !lastName || !email || !country || !password) {
        return res.status(400).json({
            success: false,
            message: 'Please fill in all required fields'
        });
    }

    if (!validateEmail(email)) {
        return res.status(400).json({
            success: false,
            message: 'Please enter a valid email address'
        });
    }

    if (!validatePassword(password)) {
        return res.status(400).json({
            success: false,
            message: 'Password must be at least 8 characters with 1 uppercase letter and 1 number'
        });
    }

    if (password !== confirmPassword) {
        return res.status(400).json({
            success: false,
            message: 'Passwords do not match'
        });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
        return res.status(400).json({
            success: false,
            message: 'Email already registered. Please login instead.'
        });
    }

    // Create user
    const userData = {
        firstName,
        lastName,
        email: email.toLowerCase(),
        phone,
        country,
        password,
        isVerified: true // Auto-verify for now
    };

    // Handle referral
    if (referralCode) {
        const referrer = await User.findOne({ referralCode });
        if (referrer) {
            userData.referredBy = referrer._id;
            referrer.stats.referrals += 1;
            await referrer.save();
            
            // Give referral bonus to referrer
            referrer.wallet.balance += 50;
            referrer.wallet.totalEarnings += 50;
            await referrer.save();
        }
    }

    const user = new User(userData);
    user.generateReferralCode();
    await user.save();

    // Generate token
    const token = generateToken(user._id, user.email, user.role);

    res.status(201).json({
        success: true,
        message: 'Account created successfully! Welcome to SurveyHub.',
        token,
        user: {
            id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            country: user.country,
            role: user.role,
            referralCode: user.referralCode
        }
    });
}));

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', asyncHandler(async (req, res) => {
    const { email, password, rememberMe } = req.body;

    // Validation
    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Please provide email and password'
        });
    }

    // Find user and include password
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
        return res.status(401).json({
            success: false,
            message: 'Invalid email or password'
        });
    }

    // Check password
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
        return res.status(401).json({
            success: false,
            message: 'Invalid email or password'
        });
    }

    // Generate token
    const token = generateToken(user._id, user.email, user.role);

    res.json({
        success: true,
        message: `Welcome back, ${user.firstName}!`,
        token,
        user: {
            id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            country: user.country,
            role: user.role,
            wallet: user.wallet,
            stats: user.stats,
            referralCode: user.referralCode
        }
    });
}));

// @route   GET /api/auth/me
// @desc    Get current logged in user
// @access  Private
router.get('/me', protect, asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);

    if (!user) {
        return res.status(404).json({
            success: false,
            message: 'User not found'
        });
    }

    res.json({
        success: true,
        user: {
            id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phone: user.phone,
            country: user.country,
            role: user.role,
            isVerified: user.isVerified,
            wallet: user.wallet,
            stats: user.stats,
            paymentMethods: user.paymentMethods,
            referralCode: user.referralCode
        }
    });
}));

// @route   PUT /api/auth/updateprofile
// @desc    Update user profile
// @access  Private
router.put('/updateprofile', protect, asyncHandler(async (req, res) => {
    const { firstName, lastName, phone } = req.body;

    const user = await User.findById(req.user.id);

    if (user) {
        user.firstName = firstName || user.firstName;
        user.lastName = lastName || user.lastName;
        user.phone = phone || user.phone;

        await user.save();

        res.json({
            success: true,
            message: 'Profile updated successfully',
            user: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                phone: user.phone,
                country: user.country
            }
        });
    }
}));

module.exports = router;
