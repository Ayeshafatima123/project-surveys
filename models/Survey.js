const mongoose = require('mongoose');

const surveySchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Survey title is required'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Survey description is required']
    },
    category: {
        type: String,
        enum: ['market-research', 'product-feedback', 'customer-satisfaction', 'academic', 'political', 'healthcare', 'technology', 'lifestyle', 'finance', 'other'],
        default: 'market-research'
    },
    reward: {
        type: Number,
        required: [true, 'Survey reward is required'],
        min: 0
    },
    rewardType: {
        type: String,
        enum: ['cash', 'points', 'gift-card'],
        default: 'cash'
    },
    estimatedTime: {
        type: Number, // in minutes
        required: [true, 'Estimated time is required'],
        min: 1
    },
    questions: [{
        questionText: {
            type: String,
            required: true
        },
        questionType: {
            type: String,
            enum: ['multiple-choice', 'single-choice', 'rating', 'text', 'scale'],
            required: true
        },
        options: [String], // For multiple/single choice
        required: {
            type: Boolean,
            default: true
        },
        minRating: Number, // For rating questions
        maxRating: Number // For rating questions
    }],
    eligibility: {
        minAge: Number,
        maxAge: Number,
        countries: [String],
        genders: [String],
        minSurveysCompleted: {
            type: Number,
            default: 0
        }
    },
    status: {
        type: String,
        enum: ['draft', 'active', 'paused', 'completed', 'expired'],
        default: 'active'
    },
    totalSlots: {
        type: Number,
        default: 100
    },
    filledSlots: {
        type: Number,
        default: 0
    },
    startDate: {
        type: Date,
        default: Date.now
    },
    endDate: Date,
    isFeatured: {
        type: Boolean,
        default: false
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Admin'
    }
}, {
    timestamps: true
});

// Check if survey is available
surveySchema.virtual('isAvailable').get(function() {
    const now = new Date();
    return this.status === 'active' && 
           this.filledSlots < this.totalSlots &&
           (!this.endDate || now <= this.endDate);
});

// Check if user is eligible
surveySchema.methods.isUserEligible = function(userProfile) {
    const eligibility = this.eligibility;
    
    if (eligibility.countries.length > 0 && !eligibility.countries.includes(userProfile.country)) {
        return false;
    }
    
    if (eligibility.minSurveysCompleted > userProfile.stats?.surveysCompleted || 0) {
        return false;
    }
    
    // Age verification would need birthdate in profile
    
    return true;
};

const Survey = mongoose.model('Survey', surveySchema);

module.exports = Survey;
