const express = require('express');
const router = express.Router();
const Survey = require('../models/Survey');
const SurveyResponse = require('../models/SurveyResponse');
const { protect, asyncHandler } = require('../middleware/auth');

// @route   GET /api/surveys
// @desc    Get all available surveys
// @access  Public
router.get('/', asyncHandler(async (req, res) => {
    const { category, minReward, maxTime, featured, limit = 20 } = req.query;

    const query = { status: 'active' };

    // Filter by category
    if (category) {
        query.category = category;
    }

    // Filter by minimum reward
    if (minReward) {
        query.reward = { $gte: Number(minReward) };
    }

    // Filter by maximum time
    if (maxTime) {
        query.estimatedTime = { $lte: Number(maxTime) };
    }

    // Featured surveys only
    if (featured === 'true') {
        query.isFeatured = true;
    }

    const surveys = await Survey.find(query)
        .sort({ isFeatured: -1, createdAt: -1 })
        .limit(Number(limit))
        .lean();

    // Add availability status
    const availableSurveys = surveys.map(survey => ({
        ...survey,
        isAvailable: survey.status === 'active' && 
                     survey.filledSlots < survey.totalSlots &&
                     (!survey.endDate || new Date() <= survey.endDate)
    }));

    res.json({
        success: true,
        count: availableSurveys.length,
        surveys: availableSurveys
    });
}));

// @route   GET /api/surveys/:id
// @desc    Get single survey
// @access  Public
router.get('/:id', asyncHandler(async (req, res) => {
    const survey = await Survey.findById(req.params.id);

    if (!survey) {
        return res.status(404).json({
            success: false,
            message: 'Survey not found'
        });
    }

    res.json({
        success: true,
        survey
    });
}));

// @route   POST /api/surveys/:id/start
// @desc    Start a survey
// @access  Private
router.post('/:id/start', protect, asyncHandler(async (req, res) => {
    const survey = await Survey.findById(req.params.id);

    if (!survey) {
        return res.status(404).json({
            success: false,
            message: 'Survey not found'
        });
    }

    // Check if survey is available
    if (survey.status !== 'active' || survey.filledSlots >= survey.totalSlots) {
        return res.status(400).json({
            success: false,
            message: 'Survey is no longer available'
        });
    }

    // Check if user already completed this survey
    const existingResponse = await SurveyResponse.findOne({
        survey: survey._id,
        user: req.user.id,
        status: 'completed'
    });

    if (existingResponse) {
        return res.status(400).json({
            success: false,
            message: 'You have already completed this survey'
        });
    }

    // Check for in-progress response
    let response = await SurveyResponse.findOne({
        survey: survey._id,
        user: req.user.id,
        status: 'in-progress'
    });

    if (!response) {
        // Create new response
        response = await SurveyResponse.create({
            survey: survey._id,
            user: req.user.id,
            answers: survey.questions.map((q, index) => ({
                questionIndex: index,
                questionText: q.questionText,
                answer: null,
                answerText: ''
            })),
            ipAddress: req.ip,
            deviceInfo: req.headers['user-agent']
        });
    }

    res.json({
        success: true,
        message: 'Survey started successfully',
        response: {
            id: response._id,
            surveyId: survey._id,
            title: survey.title,
            questions: survey.questions,
            estimatedTime: survey.estimatedTime,
            reward: survey.reward
        }
    });
}));

// @route   POST /api/surveys/:id/submit
// @desc    Submit survey responses
// @access  Private
router.post('/:id/submit', protect, asyncHandler(async (req, res) => {
    const { answers } = req.body;

    const survey = await Survey.findById(req.params.id);

    if (!survey) {
        return res.status(404).json({
            success: false,
            message: 'Survey not found'
        });
    }

    // Find or create response
    let response = await SurveyResponse.findOne({
        survey: survey._id,
        user: req.user.id,
        status: 'in-progress'
    });

    if (!response) {
        return res.status(400).json({
            success: false,
            message: 'No active survey session found. Please start the survey first.'
        });
    }

    // Update answers
    response.answers = answers.map((answer, index) => ({
        questionIndex: index,
        questionText: survey.questions[index]?.questionText || '',
        answer: answer,
        answerText: typeof answer === 'string' ? answer : JSON.stringify(answer)
    }));

    response.status = 'completed';
    response.completedAt = new Date();
    response.calculateTimeSpent();
    response.reward = survey.reward;

    await response.save();

    // Update survey filled slots
    survey.filledSlots += 1;
    await survey.save();

    // Update user stats
    const User = require('../models/User');
    const user = await User.findById(req.user.id);
    user.stats.surveysCompleted += 1;
    user.stats.surveysPending -= 1;
    user.wallet.balance += survey.reward;
    user.wallet.totalEarnings += survey.reward;
    user.wallet.rewardPoints += Math.floor(survey.reward / 10);
    await user.save();

    // Create earning record
    const Earning = require('../models/Earning');
    await Earning.create({
        user: req.user.id,
        type: 'survey-completion',
        amount: survey.reward,
        points: Math.floor(survey.reward / 10),
        status: 'credited',
        description: `Completed survey: ${survey.title}`,
        reference: {
            survey: survey._id,
            transactionId: `SURV-${Date.now()}-${req.user.id.toString().slice(-4)}`
        },
        metadata: {
            surveyTitle: survey.title,
            completionTime: response.timeSpent,
            ipAddress: req.ip
        },
        creditedAt: new Date()
    });

    res.json({
        success: true,
        message: 'Survey submitted successfully! Reward credited to your wallet.',
        reward: survey.reward,
        newBalance: user.wallet.balance,
        transactionId: `SURV-${Date.now()}-${req.user.id.toString().slice(-4)}`
    });
}));

// @route   GET /api/surveys/user/my-surveys
// @desc    Get user's survey responses
// @access  Private
router.get('/user/my-surveys', protect, asyncHandler(async (req, res) => {
    const { status } = req.query;

    const query = { user: req.user.id };
    if (status) {
        query.status = status;
    }

    const responses = await SurveyResponse.find(query)
        .populate('survey', 'title reward estimatedTime')
        .sort({ createdAt: -1 })
        .limit(50);

    res.json({
        success: true,
        count: responses.length,
        responses
    });
}));

module.exports = router;
