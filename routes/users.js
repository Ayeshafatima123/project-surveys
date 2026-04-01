const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, asyncHandler } = require('../middleware/auth');

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', protect, asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);

    if (!user) {
        return res.status(404).json({
            success: false,
            message: 'User not found'
        });
    }

    res.json({
        success: true,
        profile: {
            id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phone: user.phone,
            country: user.country,
            role: user.role,
            isVerified: user.isVerified,
            memberSince: user.createdAt,
            wallet: user.wallet,
            stats: user.stats,
            referralCode: user.referralCode,
            paymentMethods: user.paymentMethods
        }
    });
}));

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', protect, asyncHandler(async (req, res) => {
    const { firstName, lastName, phone } = req.body;

    const user = await User.findById(req.user.id);

    if (user) {
        user.firstName = firstName || user.firstName;
        user.lastName = lastName || user.lastName;
        user.phone = phone !== undefined ? phone : user.phone;

        await user.save();

        res.json({
            success: true,
            message: 'Profile updated successfully',
            profile: {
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

// @route   GET /api/users/stats
// @desc    Get user statistics
// @access  Private
router.get('/stats', protect, asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);

    // Get activity summary
    const Earning = require('../models/Earning');
    const SurveyResponse = require('../models/SurveyResponse');
    const Withdrawal = require('../models/Withdrawal');

    const [totalEarnings, pendingWithdrawals, completedSurveys] = await Promise.all([
        Earning.aggregate([
            { $match: { user: new require('mongoose').Types.ObjectId(req.user.id), status: 'credited' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]),
        Withdrawal.countDocuments({ user: new require('mongoose').Types.ObjectId(req.user.id), status: { $in: ['pending', 'processing'] } }),
        SurveyResponse.countDocuments({ user: new require('mongoose').Types.ObjectId(req.user.id), status: 'completed' })
    ]);

    res.json({
        success: true,
        stats: {
            surveysCompleted: user.stats.surveysCompleted,
            surveysPending: user.stats.surveysPending,
            totalEarnings: user.wallet.totalEarnings,
            currentBalance: user.wallet.balance,
            pendingAmount: user.wallet.pendingAmount,
            rewardPoints: user.wallet.rewardPoints,
            totalWithdrawals: user.stats.totalWithdrawals,
            referrals: user.stats.referrals,
            completedEarnings: totalEarnings[0]?.total || 0,
            pendingWithdrawalRequests: pendingWithdrawals
        }
    });
}));

// @route   GET /api/users/referrals
// @desc    Get user's referrals
// @access  Private
router.get('/referrals', protect, asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);

    const referredUsers = await User.find({ referredBy: req.user.id })
        .select('firstName lastName email country createdAt stats')
        .sort({ createdAt: -1 })
        .limit(50);

    const totalReferralEarnings = referredUsers.length * 50; // Rs. 50 per referral

    res.json({
        success: true,
        referralCode: user.referralCode,
        referralLink: `${process.env.FRONTEND_URL || 'http://localhost:5500'}/join.html?ref=${user.referralCode}`,
        totalReferrals: referredUsers.length,
        totalEarnings: totalReferralEarnings,
        referrals: referredUsers
    });
}));

// @route   POST /api/users/payment-methods
// @desc    Add payment method
// @access  Private
router.post('/payment-methods', protect, asyncHandler(async (req, res) => {
    const { type, accountNumber, accountTitle, bankName, branchCode, isDefault } = req.body;

    if (!type || !accountNumber || !accountTitle) {
        return res.status(400).json({
            success: false,
            message: 'Please fill in all required fields'
        });
    }

    const user = await User.findById(req.user.id);

    // If default, remove default from others
    if (isDefault) {
        user.paymentMethods.forEach(pm => pm.isDefault = false);
    }

    // Add new payment method
    user.paymentMethods.push({
        type,
        accountNumber,
        accountTitle,
        bankName,
        branchCode,
        isDefault: isDefault || user.paymentMethods.length === 0
    });

    await user.save();

    res.json({
        success: true,
        message: 'Payment method added successfully',
        paymentMethods: user.paymentMethods
    });
}));

// @route   DELETE /api/users/payment-methods/:id
// @desc    Remove payment method
// @access  Private
router.delete('/payment-methods/:id', protect, asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);

    user.paymentMethods.id(req.params.id).remove();
    await user.save();

    res.json({
        success: true,
        message: 'Payment method removed successfully',
        paymentMethods: user.paymentMethods
    });
}));

module.exports = router;
