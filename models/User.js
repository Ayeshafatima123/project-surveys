const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: [true, 'First name is required'],
        trim: true
    },
    lastName: {
        type: String,
        required: [true, 'Last name is required'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    phone: {
        type: String,
        trim: true
    },
    country: {
        type: String,
        required: [true, 'Country is required']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: 8,
        select: false
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    verificationToken: String,
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    // Wallet information
    wallet: {
        balance: {
            type: Number,
            default: 0
        },
        totalEarnings: {
            type: Number,
            default: 0
        },
        pendingAmount: {
            type: Number,
            default: 0
        },
        rewardPoints: {
            type: Number,
            default: 0
        }
    },
    // Payment methods
    paymentMethods: [{
        type: {
            type: String,
            enum: ['jazzcash', 'easypaisa', 'paypal', 'stripe', 'bank']
        },
        accountNumber: String,
        accountTitle: String,
        isDefault: {
            type: Boolean,
            default: false
        }
    }],
    // Statistics
    stats: {
        surveysCompleted: {
            type: Number,
            default: 0
        },
        surveysPending: {
            type: Number,
            default: 0
        },
        totalWithdrawals: {
            type: Number,
            default: 0
        },
        referrals: {
            type: Number,
            default: 0
        }
    },
    referralCode: {
        type: String,
        unique: true
    },
    referredBy: String
}, {
    timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) {
        return next();
    }
    
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Generate referral code
userSchema.methods.generateReferralCode = function() {
    const code = this._id.toString().slice(-6).toUpperCase() + Math.random().toString(36).slice(-4).toUpperCase();
    this.referralCode = code;
    return code;
};

// Get full name
userSchema.virtual('fullName').get(function() {
    return `${this.firstName} ${this.lastName}`;
});

const User = mongoose.model('User', userSchema);

module.exports = User;
