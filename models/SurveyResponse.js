const mongoose = require('mongoose');

const surveyResponseSchema = new mongoose.Schema({
    survey: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Survey',
        required: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    answers: [{
        questionIndex: Number,
        questionText: String,
        answer: mongoose.Schema.Types.Mixed, // Can be string, number, or array
        answerText: String
    }],
    status: {
        type: String,
        enum: ['in-progress', 'completed', 'partial', 'disqualified'],
        default: 'in-progress'
    },
    startedAt: {
        type: Date,
        default: Date.now
    },
    completedAt: Date,
    timeSpent: {
        type: Number, // in seconds
        default: 0
    },
    ipAddress: String,
    deviceInfo: String,
    qualificationScore: {
        type: Number,
        default: 100
    },
    reward: {
        type: Number,
        default: 0
    },
    rewardStatus: {
        type: String,
        enum: ['pending', 'approved', 'credited', 'rejected'],
        default: 'pending'
    }
}, {
    timestamps: true
});

// Index for faster queries
surveyResponseSchema.index({ user: 1, survey: 1 });
surveyResponseSchema.index({ user: 1, status: 1 });

// Calculate time spent
surveyResponseSchema.methods.calculateTimeSpent = function() {
    if (this.completedAt && this.startedAt) {
        this.timeSpent = Math.floor((this.completedAt - this.startedAt) / 1000);
    }
    return this.timeSpent;
};

const SurveyResponse = mongoose.model('SurveyResponse', surveyResponseSchema);

module.exports = SurveyResponse;
