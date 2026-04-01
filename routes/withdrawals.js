const express = require('express');
const router = express.Router();
const Withdrawal = require('../models/Withdrawal');
const User = require('../models/User');
const { protect, asyncHandler } = require('../middleware/auth');
const paymentGateway = require('../services/paymentGateways');

// @route   GET /api/withdrawals
// @desc    Get user's withdrawal history
// @access  Private
router.get('/', protect, asyncHandler(async (req, res) => {
    const { status, limit = 20 } = req.query;

    const query = { user: req.user.id };
    if (status) query.status = status;

    const withdrawals = await Withdrawal.find(query)
        .sort({ createdAt: -1 })
        .limit(Number(limit));

    res.json({
        success: true,
        count: withdrawals.length,
        withdrawals
    });
}));

// @route   GET /api/withdrawals/methods
// @desc    Get available withdrawal methods
// @access  Private
router.get('/methods', protect, asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);
    
    const methods = [
        {
            id: 'jazzcash',
            name: 'JazzCash',
            icon: '📱',
            minAmount: 500,
            maxAmount: 50000,
            processingFee: 0.02, // 2%
            processingTime: '24-48 hours',
            available: user.country === 'PK',
            fields: [
                { name: 'accountNumber', label: 'JazzCash Number', type: 'tel', placeholder: '03XXXXXXXXX' },
                { name: 'accountTitle', label: 'Account Title', type: 'text', placeholder: 'Full Name' }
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
            available: user.country === 'PK',
            fields: [
                { name: 'accountNumber', label: 'EasyPaisa Number', type: 'tel', placeholder: '03XXXXXXXXX' },
                { name: 'accountTitle', label: 'Account Title', type: 'text', placeholder: 'Full Name' }
            ]
        },
        {
            id: 'paypal',
            name: 'PayPal',
            icon: '🅿️',
            minAmount: 1500,
            maxAmount: 100000,
            processingFee: 0.034, // 3.4%
            processingTime: '3-5 business days',
            available: true,
            fields: [
                { name: 'accountNumber', label: 'PayPal Email', type: 'email', placeholder: 'your@email.com' },
                { name: 'accountTitle', label: 'PayPal Account Name', type: 'text', placeholder: 'Full Name' }
            ]
        },
        {
            id: 'bank-transfer',
            name: 'Bank Transfer',
            icon: '🏦',
            minAmount: 5000,
            maxAmount: 200000,
            processingFee: 0.01, // 1%
            processingTime: '3-7 business days',
            available: true,
            fields: [
                { name: 'accountNumber', label: 'Account Number', type: 'text', placeholder: 'IBAN or Account Number' },
                { name: 'accountTitle', label: 'Account Title', type: 'text', placeholder: 'Full Name' },
                { name: 'bankName', label: 'Bank Name', type: 'text', placeholder: 'Bank Name' },
                { name: 'branchCode', label: 'Branch Code', type: 'text', placeholder: 'Branch Code (Optional)' }
            ]
        }
    ];

    res.json({
        success: true,
        methods
    });
}));

// @route   POST /api/withdrawals
// @desc    Create withdrawal request
// @access  Private
router.post('/', protect, asyncHandler(async (req, res) => {
    const { amount, paymentMethod, paymentDetails } = req.body;

    // Validation
    if (!amount || !paymentMethod || !paymentDetails?.accountNumber || !paymentDetails?.accountTitle) {
        return res.status(400).json({
            success: false,
            message: 'Please fill in all required fields'
        });
    }

    // Get user
    const user = await User.findById(req.user.id);

    // Check minimum withdrawal
    const minAmounts = {
        'jazzcash': 1200,
        'easypaisa': 1200,
        'paypal': 1500,
        'bank-transfer': 5000
    };

    const minAmount = minAmounts[paymentMethod] || 1000;
    if (amount < minAmount) {
        return res.status(400).json({
            success: false,
            message: `Minimum withdrawal amount for ${paymentMethod} is Rs. ${minAmount}`
        });
    }

    // Check sufficient balance
    if (amount > user.wallet.balance) {
        return res.status(400).json({
            success: false,
            message: 'Insufficient balance. Please earn more before withdrawing.'
        });
    }

    // Calculate processing fee
    const feePercentages = {
        'jazzcash': 0.02,
        'easypaisa': 0.02,
        'paypal': 0.034,
        'bank-transfer': 0.01
    };

    const processingFee = Math.min(amount * (feePercentages[paymentMethod] || 0.02), 500);
    const netAmount = amount - processingFee;

    // Create withdrawal request
    const withdrawal = await Withdrawal.create({
        user: req.user.id,
        amount,
        paymentMethod,
        paymentDetails,
        processingFee,
        netAmount,
        status: 'pending',
        notes: `Withdrawal request via ${paymentMethod}`
    });

    // Deduct from user balance
    user.wallet.balance -= amount;
    user.wallet.pendingAmount += amount;
    await user.save();

    res.status(201).json({
        success: true,
        message: 'Withdrawal request submitted successfully!',
        withdrawal: {
            id: withdrawal._id,
            amount: withdrawal.amount,
            paymentMethod: withdrawal.paymentMethod,
            processingFee: withdrawal.processingFee,
            netAmount: withdrawal.netAmount,
            status: withdrawal.status,
            estimatedProcessing: withdrawal.paymentMethod === 'jazzcash' || withdrawal.paymentMethod === 'easypaisa' 
                ? '24-48 hours' 
                : '3-7 business days'
        },
        remainingBalance: user.wallet.balance
    });
}));

// @route   POST /api/withdrawals/:id/cancel
// @desc    Cancel pending withdrawal
// @access  Private
router.post('/:id/cancel', protect, asyncHandler(async (req, res) => {
    const withdrawal = await Withdrawal.findOne({
        _id: req.params.id,
        user: req.user.id,
        status: 'pending'
    });

    if (!withdrawal) {
        return res.status(404).json({
            success: false,
            message: 'Pending withdrawal not found'
        });
    }

    // Refund to balance
    const user = await User.findById(req.user.id);
    user.wallet.balance += withdrawal.amount;
    user.wallet.pendingAmount -= withdrawal.amount;
    await user.save();

    withdrawal.status = 'rejected';
    withdrawal.adminNotes = 'Cancelled by user';
    await withdrawal.save();

    res.json({
        success: true,
        message: 'Withdrawal cancelled successfully',
        refundedAmount: withdrawal.amount,
        newBalance: user.wallet.balance
    });
}));

module.exports = router;
