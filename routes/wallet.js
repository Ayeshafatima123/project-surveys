const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Earning = require('../models/Earning');
const { protect, asyncHandler } = require('../middleware/auth');

// @route   GET /api/wallet
// @desc    Get user wallet balance
// @access  Private
router.get('/', protect, asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);

    if (!user) {
        return res.status(404).json({
            success: false,
            message: 'User not found'
        });
    }

    res.json({
        success: true,
        wallet: {
            balance: user.wallet.balance,
            totalEarnings: user.wallet.totalEarnings,
            pendingAmount: user.wallet.pendingAmount,
            rewardPoints: user.wallet.rewardPoints,
            formattedBalance: `Rs. ${user.wallet.balance.toLocaleString()}`,
            canWithdraw: user.wallet.balance >= 1200 // Minimum withdrawal amount
        }
    });
}));

// @route   GET /api/wallet/earnings
// @desc    Get user earnings history
// @access  Private
router.get('/earnings', protect, asyncHandler(async (req, res) => {
    const { status, type, limit = 50 } = req.query;

    const query = { user: req.user.id };
    if (status) query.status = status;
    if (type) query.type = type;

    const earnings = await Earning.find(query)
        .sort({ createdAt: -1 })
        .limit(Number(limit))
        .populate('reference.survey', 'title');

    const totalEarnings = earnings
        .filter(e => e.status === 'credited')
        .reduce((sum, e) => sum + e.amount, 0);

    res.json({
        success: true,
        count: earnings.length,
        totalEarnings,
        earnings
    });
}));

// @route   GET /api/wallet/stats
// @desc    Get wallet statistics
// @access  Private
router.get('/stats', protect, asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);

    // Get earnings by type
    const earningsByType = await Earning.aggregate([
        { $match: { user: new require('mongoose').Types.ObjectId(req.user.id), status: 'credited' } },
        { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]);

    // Get monthly earnings (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyEarnings = await Earning.aggregate([
        { 
            $match: { 
                user: new require('mongoose').Types.ObjectId(req.user.id),
                status: 'credited',
                createdAt: { $gte: sixMonthsAgo }
            } 
        },
        {
            $group: {
                _id: {
                    year: { $year: '$createdAt' },
                    month: { $month: '$createdAt' }
                },
                total: { $sum: '$amount' },
                count: { $sum: 1 }
            }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
        success: true,
        stats: {
            currentBalance: user.wallet.balance,
            totalEarnings: user.wallet.totalEarnings,
            totalWithdrawn: user.wallet.totalEarnings - user.wallet.balance,
            rewardPoints: user.wallet.rewardPoints,
            surveysCompleted: user.stats.surveysCompleted,
            earningsByType,
            monthlyEarnings
        }
    });
}));

// @route   POST /api/wallet/claim-bonus
// @desc    Claim daily bonus
// @access  Private
router.post('/claim-bonus', protect, asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);

    // Check if already claimed today
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastBonus = await Earning.findOne({
        user: req.user.id,
        type: 'daily-bonus',
        createdAt: { $gte: today }
    });

    if (lastBonus) {
        return res.status(400).json({
            success: false,
            message: 'Daily bonus already claimed today. Come back tomorrow!'
        });
    }

    // Calculate bonus (can be increased with streaks)
    const bonusAmount = 10; // Rs. 10 daily bonus
    const bonusPoints = 1;

    // Update user wallet
    user.wallet.balance += bonusAmount;
    user.wallet.totalEarnings += bonusAmount;
    user.wallet.rewardPoints += bonusPoints;
    await user.save();

    // Create earning record
    const earning = await Earning.create({
        user: req.user.id,
        type: 'daily-bonus',
        amount: bonusAmount,
        points: bonusPoints,
        status: 'credited',
        description: 'Daily login bonus',
        creditedAt: new Date()
    });

    res.json({
        success: true,
        message: 'Daily bonus claimed successfully!',
        bonus: {
            amount: bonusAmount,
            points: bonusPoints
        },
        newBalance: user.wallet.balance
    });
}));

// @route   POST /api/wallet/referral-bonus
// @desc    Claim referral bonus
// @access  Private
router.post('/referral-bonus', protect, asyncHandler(async (req, res) => {
    const { referredUserId } = req.body;

    const user = await User.findById(req.user.id);

    // Check if bonus already claimed for this referral
    const existingBonus = await Earning.findOne({
        user: req.user.id,
        type: 'referral-bonus',
        'reference.referralUser': referredUserId
    });

    if (existingBonus) {
        return res.status(400).json({
            success: false,
            message: 'Referral bonus already claimed for this user'
        });
    }

    const bonusAmount = 50; // Rs. 50 per referral
    const bonusPoints = 5;

    user.wallet.balance += bonusAmount;
    user.wallet.totalEarnings += bonusAmount;
    user.wallet.rewardPoints += bonusPoints;
    await user.save();

    const earning = await Earning.create({
        user: req.user.id,
        type: 'referral-bonus',
        amount: bonusAmount,
        points: bonusPoints,
        status: 'credited',
        description: 'Referral bonus',
        reference: {
            referralUser: referredUserId,
            transactionId: `REF-${Date.now()}`
        },
        creditedAt: new Date()
    });

    res.json({
        success: true,
        message: 'Referral bonus claimed successfully!',
        bonus: {
            amount: bonusAmount,
            points: bonusPoints
        },
        newBalance: user.wallet.balance
    });
}));

module.exports = router;
