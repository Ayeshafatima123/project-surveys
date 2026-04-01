const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Survey = require('../models/Survey');

dotenv.config();

const surveys = [
    {
        title: "Consumer Shopping Habits Survey",
        description: "Help us understand your online shopping preferences and habits. Share your experiences with e-commerce platforms.",
        category: "market-research",
        reward: 150,
        rewardType: "cash",
        estimatedTime: 10,
        questions: [
            {
                questionText: "How often do you shop online?",
                questionType: "single-choice",
                options: ["Daily", "Weekly", "Monthly", "Rarely"],
                required: true
            },
            {
                questionText: "Which platforms do you use most?",
                questionType: "multiple-choice",
                options: ["Amazon", "eBay", "Daraz", "AliExpress", "Other"],
                required: true
            },
            {
                questionText: "Rate your overall online shopping experience",
                questionType: "rating",
                minRating: 1,
                maxRating: 5,
                required: true
            },
            {
                questionText: "What improvements would you suggest?",
                questionType: "text",
                required: false
            }
        ],
        eligibility: {
            minAge: 18,
            countries: ["PK", "US", "UK", "CA", "IN"],
            minSurveysCompleted: 0
        },
        totalSlots: 500,
        isFeatured: true
    },
    {
        title: "Mobile App Usage Study",
        description: "Share insights about your daily mobile app usage. Help developers create better user experiences.",
        category: "technology",
        reward: 200,
        rewardType: "cash",
        estimatedTime: 15,
        questions: [
            {
                questionText: "How many hours daily do you spend on mobile apps?",
                questionType: "single-choice",
                options: ["Less than 1 hour", "1-3 hours", "3-5 hours", "5+ hours"],
                required: true
            },
            {
                questionText: "Which app categories do you use most? (Select all that apply)",
                questionType: "multiple-choice",
                options: ["Social Media", "Gaming", "Productivity", "Shopping", "Entertainment", "Education"],
                required: true
            },
            {
                questionText: "What frustrates you most about mobile apps?",
                questionType: "text",
                required: true
            }
        ],
        eligibility: {
            minAge: 16,
            countries: ["PK", "US", "UK", "IN"],
            minSurveysCompleted: 0
        },
        totalSlots: 300,
        isFeatured: true
    },
    {
        title: "Food Delivery Services Feedback",
        description: "Tell us about your food delivery experiences. Help improve restaurant delivery services.",
        category: "customer-satisfaction",
        reward: 100,
        rewardType: "cash",
        estimatedTime: 8,
        questions: [
            {
                questionText: "Which food delivery apps do you use?",
                questionType: "multiple-choice",
                options: ["FoodPanda", "Uber Eats", "DoorDash", "GrabFood", "Other"],
                required: true
            },
            {
                questionText: "How satisfied are you with delivery times?",
                questionType: "scale",
                minRating: 1,
                maxRating: 10,
                required: true
            },
            {
                questionText: "Average monthly spending on food delivery",
                questionType: "single-choice",
                options: ["Under Rs. 1000", "Rs. 1000-3000", "Rs. 3000-5000", "Above Rs. 5000"],
                required: true
            }
        ],
        eligibility: {
            minAge: 18,
            countries: ["PK"],
            minSurveysCompleted: 0
        },
        totalSlots: 400,
        isFeatured: false
    },
    {
        title: "Digital Payment Preferences",
        description: "Share your preferences and experiences with digital payment methods in Pakistan.",
        category: "finance",
        reward: 250,
        rewardType: "cash",
        estimatedTime: 12,
        questions: [
            {
                questionText: "Which digital payment methods do you use?",
                questionType: "multiple-choice",
                options: ["JazzCash", "EasyPaisa", "Bank Transfer", "Credit/Debit Card", "PayPal", "Cash"],
                required: true
            },
            {
                questionText: "How often do you make digital payments?",
                questionType: "single-choice",
                options: ["Daily", "Weekly", "Monthly", "Rarely"],
                required: true
            },
            {
                questionText: "Rate your trust in digital payment systems",
                questionType: "rating",
                minRating: 1,
                maxRating: 5,
                required: true
            },
            {
                questionText: "What concerns do you have about digital payments?",
                questionType: "text",
                required: false
            }
        ],
        eligibility: {
            minAge: 18,
            countries: ["PK"],
            minSurveysCompleted: 0
        },
        totalSlots: 600,
        isFeatured: true
    },
    {
        title: "Streaming Services Survey",
        description: "Tell us about your video and music streaming habits. Help improve content recommendations.",
        category: "lifestyle",
        reward: 180,
        rewardType: "cash",
        estimatedTime: 10,
        questions: [
            {
                questionText: "Which streaming services do you subscribe to?",
                questionType: "multiple-choice",
                options: ["Netflix", "Amazon Prime", "Disney+", "YouTube Premium", "Spotify", "None"],
                required: true
            },
            {
                questionText: "Hours spent streaming per week",
                questionType: "single-choice",
                options: ["Less than 5", "5-10", "10-20", "20+"],
                required: true
            },
            {
                questionText: "What content do you prefer most?",
                questionType: "text",
                required: true
            }
        ],
        eligibility: {
            minAge: 16,
            countries: ["PK", "US", "UK", "CA", "IN"],
            minSurveysCompleted: 0
        },
        totalSlots: 350,
        isFeatured: false
    },
    {
        title: "Health & Wellness Habits",
        description: "Share your health and wellness routines. Contribute to important health research.",
        category: "healthcare",
        reward: 300,
        rewardType: "cash",
        estimatedTime: 20,
        questions: [
            {
                questionText: "How would you rate your overall health?",
                questionType: "single-choice",
                options: ["Excellent", "Very Good", "Good", "Fair", "Poor"],
                required: true
            },
            {
                questionText: "How many days per week do you exercise?",
                questionType: "single-choice",
                options: ["0", "1-2", "3-4", "5+"],
                required: true
            },
            {
                questionText: "Do you use any health/fitness apps?",
                questionType: "multiple-choice",
                options: ["MyFitnessPal", "Fitbit", "Apple Health", "Google Fit", "None"],
                required: true
            },
            {
                questionText: "What are your main health goals?",
                questionType: "text",
                required: false
            }
        ],
        eligibility: {
            minAge: 18,
            countries: ["PK", "US", "UK", "CA"],
            minSurveysCompleted: 0
        },
        totalSlots: 250,
        isFeatured: true
    },
    {
        title: "Social Media Trends 2026",
        description: "Share your social media usage patterns and preferences. Understand emerging trends.",
        category: "technology",
        reward: 120,
        rewardType: "cash",
        estimatedTime: 8,
        questions: [
            {
                questionText: "Which social media platforms do you use daily?",
                questionType: "multiple-choice",
                options: ["Facebook", "Instagram", "TikTok", "Twitter/X", "LinkedIn", "Snapchat"],
                required: true
            },
            {
                questionText: "Average daily social media time",
                questionType: "single-choice",
                options: ["Less than 1 hour", "1-3 hours", "3-5 hours", "5+ hours"],
                required: true
            },
            {
                questionText: "What type of content do you engage with most?",
                questionType: "text",
                required: true
            }
        ],
        eligibility: {
            minAge: 16,
            countries: ["PK", "US", "UK", "IN"],
            minSurveysCompleted: 0
        },
        totalSlots: 800,
        isFeatured: false
    },
    {
        title: "Online Learning Experience",
        description: "Share your experiences with online education and e-learning platforms.",
        category: "academic",
        reward: 200,
        rewardType: "cash",
        estimatedTime: 15,
        questions: [
            {
                questionText: "Have you taken any online courses?",
                questionType: "single-choice",
                options: ["Yes, multiple", "Yes, one or two", "No, but interested", "No, not interested"],
                required: true
            },
            {
                questionText: "Which platforms have you used?",
                questionType: "multiple-choice",
                options: ["Coursera", "Udemy", "edX", "Khan Academy", "YouTube", "Other"],
                required: false
            },
            {
                questionText: "Rate the effectiveness of online learning vs traditional",
                questionType: "scale",
                minRating: 1,
                maxRating: 10,
                required: true
            }
        ],
        eligibility: {
            minAge: 16,
            countries: ["PK", "US", "UK", "IN"],
            minSurveysCompleted: 0
        },
        totalSlots: 400,
        isFeatured: false
    }
];

const seedDatabase = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/surveyhub');
        console.log('✅ MongoDB Connected');

        // Clear existing surveys
        await Survey.deleteMany({});
        console.log('🗑️  Existing surveys cleared');

        // Insert surveys
        await Survey.insertMany(surveys);
        console.log(`✅ ${surveys.length} surveys added successfully`);

        console.log('\n📊 SurveyHub Database Seeded!');
        console.log('Run the server with: npm start');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();
