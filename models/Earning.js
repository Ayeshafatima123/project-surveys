const mongoose = require('mongoose');

const earningSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        enum: ['survey-completion', 'referral-bonus', 'signup-bonus', 'daily-bonus', 'contest', 'other'],
        required: true
    },
    amount: {
        type: Number,
        required: [true, 'Amount is required'],
        min: 0
    },
    points: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'credited', 'rejected'],
        default: 'pending'
    },
    description: {
        type: String,
        required: true
    },
    reference: {
        survey: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Survey'
        },
        referralUser: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        transactionId: String
    },
    metadata: {
        surveyTitle: String,
        completionTime: Number, // in minutes
        ipAddress: String,
        deviceInfo: String
    },
    creditedAt: Date,
    rejectedReason: String
}, {
    timestamps: true
});

// Index for faster queries
earningSchema.index({ user: 1, createdAt: -1 });
earningSchema.index({ user: 1, status: 1 });

const Earning = mongoose.model('Earning', earningSchema);

module.exports = Earning;
