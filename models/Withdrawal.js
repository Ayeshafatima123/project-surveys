const mongoose = require('mongoose');

const withdrawalSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    amount: {
        type: Number,
        required: [true, 'Amount is required'],
        min: 1
    },
    paymentMethod: {
        type: String,
        enum: ['jazzcash', 'easypaisa', 'paypal', 'stripe', 'bank-transfer'],
        required: true
    },
    paymentDetails: {
        accountNumber: {
            type: String,
            required: true
        },
        accountTitle: {
            type: String,
            required: true
        },
        bankName: String,
        branchCode: String
    },
    status: {
        type: String,
        enum: ['pending', 'processing', 'approved', 'completed', 'rejected'],
        default: 'pending'
    },
    transactionId: String,
    processingFee: {
        type: Number,
        default: 0
    },
    netAmount: {
        type: Number,
        required: true
    },
    notes: String,
    adminNotes: String,
    processedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Admin'
    },
    processedAt: Date,
    completedAt: Date,
    rejectedReason: String
}, {
    timestamps: true
});

// Index for faster queries
withdrawalSchema.index({ user: 1, createdAt: -1 });
withdrawalSchema.index({ status: 1 });

// Calculate net amount before saving
withdrawalSchema.pre('save', function(next) {
    if (this.amount && this.processingFee) {
        this.netAmount = this.amount - this.processingFee;
    }
    next();
});

// Static method to get minimum withdrawal amount
withdrawalSchema.statics.getMinWithdrawal = function(paymentMethod) {
    const minAmounts = {
        'jazzcash': 500,
        'easypaisa': 500,
        'paypal': 10, // USD
        'stripe': 10, // USD
        'bank-transfer': 5000
    };
    return minAmounts[paymentMethod] || 1000;
};

// Static method to get processing fee
withdrawalSchema.statics.getProcessingFee = function(paymentMethod, amount) {
    const fees = {
        'jazzcash': 0.02, // 2%
        'easypaisa': 0.02, // 2%
        'paypal': 0.034, // 3.4%
        'stripe': 0.029, // 2.9%
        'bank-transfer': 0.01 // 1%
    };
    const feePercentage = fees[paymentMethod] || 0.02;
    return Math.min(amount * feePercentage, 500); // Cap at 500
};

const Withdrawal = mongoose.model('Withdrawal', withdrawalSchema);

module.exports = Withdrawal;
