const express = require('express');
const router = express.Router();
const Withdrawal = require('../models/Withdrawal');
const User = require('../models/User');
const { protect, asyncHandler } = require('../middleware/auth');
const paymentGateway = require('../services/paymentGateways');

// @route   GET /api/admin/withdrawals
// @desc    Get all withdrawals (Admin only)
// @access  Private/Admin
router.get('/', protect, asyncHandler(async (req, res) => {
    // Check admin role
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Admin only.'
        });
    }

    const { status, page = 1, limit = 50 } = req.query;
    const query = {};
    
    if (status) query.status = status;

    const withdrawals = await Withdrawal.find(query)
        .populate('user', 'name email phone')
        .sort({ createdAt: -1 })
        .limit(Number(limit))
        .skip((page - 1) * limit);

    const total = await Withdrawal.countDocuments(query);

    res.json({
        success: true,
        count: withdrawals.length,
        total,
        page: Number(page),
        pages: Math.ceil(total / limit),
        withdrawals
    });
}));

// @route   POST /api/admin/withdrawals/:id/approve
// @desc    Approve and process withdrawal (Admin only)
// @access  Private/Admin
router.post('/:id/approve', protect, asyncHandler(async (req, res) => {
    // Check admin role
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Admin only.'
        });
    }

    const withdrawal = await Withdrawal.findById(req.params.id).populate('user');
    
    if (!withdrawal) {
        return res.status(404).json({
            success: false,
            message: 'Withdrawal not found'
        });
    }

    if (withdrawal.status !== 'pending') {
        return res.status(400).json({
            success: false,
            message: `Cannot approve withdrawal with status: ${withdrawal.status}`
        });
    }

    // Generate unique transaction reference
    const transactionRef = `WD-${Date.now()}-${withdrawal._id.toString().slice(-6)}`;

    // Process payment through gateway (for jazzcash/easypaisa)
    let paymentResult = { success: true, status: 'completed', transactionId: transactionRef };
    
    if (['jazzcash', 'easypaisa'].includes(withdrawal.paymentMethod)) {
        // Validate account number
        const isValid = paymentGateway.validateAccount(
            withdrawal.paymentMethod, 
            withdrawal.paymentDetails.accountNumber
        );

        if (!isValid) {
            return res.status(400).json({
                success: false,
                message: `Invalid ${withdrawal.paymentMethod} account number format`
            });
        }

        // Process payment through gateway
        paymentResult = await paymentGateway.processWithdrawal(withdrawal.paymentMethod, {
            accountNumber: withdrawal.paymentDetails.accountNumber,
            accountTitle: withdrawal.paymentDetails.accountTitle,
            amount: withdrawal.netAmount,
            transactionRef
        });

        if (!paymentResult.success) {
            withdrawal.status = 'rejected';
            withdrawal.rejectedReason = `Payment gateway error: ${paymentResult.error}`;
            withdrawal.adminNotes = `Auto-rejected at ${new Date().toISOString()}`;
            withdrawal.processedBy = req.user.id;
            withdrawal.processedAt = new Date();

            // Refund to user
            withdrawal.user.wallet.balance += withdrawal.amount;
            withdrawal.user.wallet.pendingAmount -= withdrawal.amount;
            await withdrawal.user.save();
            await withdrawal.save();

            return res.status(400).json({
                success: false,
                message: `Payment failed: ${paymentResult.error}`,
                refunded: true
            });
        }
    }

    // Update withdrawal
    withdrawal.status = paymentResult.status === 'completed' ? 'completed' : 'processing';
    withdrawal.transactionId = paymentResult.transactionId || transactionRef;
    withdrawal.processedBy = req.user.id;
    withdrawal.processedAt = new Date();
    
    if (paymentResult.status === 'completed') {
        withdrawal.completedAt = new Date();
    }

    withdrawal.adminNotes = `Approved and processed by ${req.user.name} at ${new Date().toISOString()}`;
    withdrawal.gatewayResponse = paymentResult;
    
    await withdrawal.save();

    // Update user stats
    withdrawal.user.stats.totalWithdrawals = (withdrawal.user.stats.totalWithdrawals || 0) + 1;
    withdrawal.user.stats.totalWithdrawn = (withdrawal.user.stats.totalWithdrawn || 0) + withdrawal.amount;
    await withdrawal.user.save();

    res.json({
        success: true,
        message: 'Withdrawal approved successfully',
        withdrawal: {
            id: withdrawal._id,
            status: withdrawal.status,
            transactionId: withdrawal.transactionId,
            gatewayResponse: paymentResult
        }
    });
}));

// @route   POST /api/admin/withdrawals/:id/reject
// @desc    Reject withdrawal (Admin only)
// @access  Private/Admin
router.post('/:id/reject', protect, asyncHandler(async (req, res) => {
    // Check admin role
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Admin only.'
        });
    }

    const { reason } = req.body;

    const withdrawal = await Withdrawal.findById(req.params.id).populate('user');
    
    if (!withdrawal) {
        return res.status(404).json({
            success: false,
            message: 'Withdrawal not found'
        });
    }

    if (withdrawal.status !== 'pending') {
        return res.status(400).json({
            success: false,
            message: `Cannot reject withdrawal with status: ${withdrawal.status}`
        });
    }

    // Update withdrawal
    withdrawal.status = 'rejected';
    withdrawal.rejectedReason = reason || 'Rejected by admin';
    withdrawal.processedBy = req.user.id;
    withdrawal.processedAt = new Date();
    withdrawal.adminNotes = `Rejected by ${req.user.name}: ${withdrawal.rejectedReason}`;
    
    await withdrawal.save();

    // Refund to user balance
    withdrawal.user.wallet.balance += withdrawal.amount;
    withdrawal.user.wallet.pendingAmount -= withdrawal.amount;
    await withdrawal.user.save();

    res.json({
        success: true,
        message: 'Withdrawal rejected and amount refunded',
        refundedAmount: withdrawal.amount,
        newBalance: withdrawal.user.wallet.balance
    });
}));

// @route   GET /api/admin/withdrawals/:id/status
// @desc    Check payment gateway status for withdrawal
// @access  Private/Admin
router.get('/:id/status', protect, asyncHandler(async (req, res) => {
    // Check admin role
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Admin only.'
        });
    }

    const withdrawal = await Withdrawal.findById(req.params.id);
    
    if (!withdrawal) {
        return res.status(404).json({
            success: false,
            message: 'Withdrawal not found'
        });
    }

    // Check status through payment gateway
    if (['jazzcash', 'easypaisa'].includes(withdrawal.paymentMethod) && withdrawal.transactionId) {
        const gatewayStatus = await paymentGateway.checkStatus(
            withdrawal.paymentMethod,
            withdrawal.transactionId
        );

        res.json({
            success: true,
            withdrawal: {
                id: withdrawal._id,
                status: withdrawal.status,
                paymentMethod: withdrawal.paymentMethod
            },
            gateway: gatewayStatus
        });
    } else {
        res.json({
            success: true,
            withdrawal: {
                id: withdrawal._id,
                status: withdrawal.status,
                paymentMethod: withdrawal.paymentMethod
            },
            gateway: null
        });
    }
}));

// @route   GET /api/admin/withdrawals/stats/summary
// @desc    Get withdrawal statistics
// @access  Private/Admin
router.get('/stats/summary', protect, asyncHandler(async (req, res) => {
    // Check admin role
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Admin only.'
        });
    }

    const stats = await Withdrawal.aggregate([
        {
            $group: {
                _id: '$status',
                count: { $sum: 1 },
                totalAmount: { $sum: '$amount' }
            }
        }
    ]);

    const summary = {
        pending: { count: 0, amount: 0 },
        processing: { count: 0, amount: 0 },
        approved: { count: 0, amount: 0 },
        completed: { count: 0, amount: 0 },
        rejected: { count: 0, amount: 0 }
    };

    stats.forEach(stat => {
        if (summary[stat._id] !== undefined) {
            summary[stat._id] = {
                count: stat.count,
                amount: stat.totalAmount
            };
        }
    });

    res.json({
        success: true,
        summary
    });
}));

module.exports = router;
