// Dashboard - Backend Integration
// Check authentication on load
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }

    // Load user data and initialize dashboard
    loadDashboard();
});

// Global variables
let currentUser = null;
let surveysList = [];
let currentSurvey = null;
let currentQuestionIndex = 0;
let surveyAnswers = [];

// Load Dashboard Data
async function loadDashboard() {
    try {
        // Get current user
        const userResponse = await api.auth.getCurrentUser();
        currentUser = userResponse.user;
        
        // Update UI with user info
        updateUserInterface();
        
        // Load surveys
        await loadSurveysFromAPI();
        
        // Load wallet data
        await loadWalletData();
        
        // Load recent activity
        await loadRecentActivity();
        
    } catch (error) {
        console.error('Error loading dashboard:', error);
        if (error.message.includes('authorized')) {
            window.location.href = 'login.html';
        }
    }
}

// Update User Interface
function updateUserInterface() {
    // Update header
    const userName = document.getElementById('userName');
    const userAvatar = document.getElementById('userAvatar');
    
    if (userName) {
        userName.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
    }
    
    if (userAvatar) {
        userAvatar.textContent = currentUser.firstName.charAt(0).toUpperCase();
    }
}

// Load Surveys from API
async function loadSurveysFromAPI() {
    try {
        const response = await api.surveys.getAll({ limit: 20 });
        surveysList = response.surveys || [];
        displaySurveys(surveysList);
    } catch (error) {
        console.error('Error loading surveys:', error);
        // Show sample surveys if API fails
        displaySurveys(getSampleSurveys());
    }
}

// Get sample surveys (fallback)
function getSampleSurveys() {
    return [
        {
            _id: '1',
            title: "Consumer Shopping Habits Survey",
            description: "Help us understand your online shopping preferences and habits.",
            reward: 150,
            estimatedTime: 10,
            category: "market-research",
            isFeatured: true,
            questions: [
                { questionText: "How often do you shop online?", questionType: "single-choice", options: ["Daily", "Weekly", "Monthly", "Rarely"] },
                { questionText: "Which platforms do you use most?", questionType: "multiple-choice", options: ["Amazon", "eBay", "Daraz", "AliExpress"] }
            ]
        },
        {
            _id: '2',
            title: "Mobile App Usage Study",
            description: "Share insights about your daily mobile app usage.",
            reward: 200,
            estimatedTime: 15,
            category: "technology",
            isFeatured: true,
            questions: [
                { questionText: "How many hours daily on mobile apps?", questionType: "single-choice", options: ["<1hr", "1-3hrs", "3-5hrs", "5+hrs"] }
            ]
        },
        {
            _id: '3',
            title: "Food Delivery Services Feedback",
            description: "Tell us about your food delivery experiences.",
            reward: 100,
            estimatedTime: 8,
            category: "customer-satisfaction",
            isFeatured: false,
            questions: []
        },
        {
            _id: '4',
            title: "Digital Payment Preferences",
            description: "Share your preferences with digital payment methods.",
            reward: 250,
            estimatedTime: 12,
            category: "finance",
            isFeatured: true,
            questions: []
        }
    ];
}

// Display Surveys
function displaySurveys(surveys) {
    const grid = document.getElementById('surveysGrid');
    if (!grid) return;

    if (surveys.length === 0) {
        grid.innerHTML = '<p style="text-align: center; color: var(--gray-color); padding: 2rem;">No surveys available at the moment. Check back later!</p>';
        return;
    }

    grid.innerHTML = surveys.map(survey => `
        <div class="survey-card ${survey.isFeatured ? 'featured' : ''}" onclick="startSurvey('${survey._id}')">
            <span class="survey-badge ${survey.isFeatured ? 'featured' : 'new'}">${survey.isFeatured ? '⭐ Featured' : '🆕 New'}</span>
            <h3 class="survey-title">${survey.title}</h3>
            <p style="color: var(--gray-color); font-size: 0.9rem; margin-bottom: 1rem;">${survey.description || ''}</p>
            <div class="survey-meta">
                <span>⏱️ ${survey.estimatedTime} min</span>
                <span>📁 ${survey.category}</span>
                <span>❓ ${survey.questions?.length || 0} questions</span>
            </div>
            <div class="survey-reward">
                <span class="reward-amount">Rs. ${survey.reward.toLocaleString()}</span>
                <button class="btn-start">Start Survey →</button>
            </div>
        </div>
    `).join('');
}

// Load Wallet Data
async function loadWalletData() {
    try {
        const response = await api.wallet.getBalance();
        const wallet = response.wallet;
        
        // Update stats cards
        updateStatCard('totalEarnings', `Rs. ${wallet.totalEarnings.toLocaleString()}`);
        updateStatCard('walletBalance', `Rs. ${wallet.balance.toLocaleString()}`);
        updateStatCard('pendingAmount', `Rs. ${wallet.pendingAmount.toLocaleString()}`);
        updateStatCard('rewardPoints', wallet.rewardPoints.toLocaleString());
        
    } catch (error) {
        console.error('Error loading wallet:', error);
    }
}

// Update Stat Card
function updateStatCard(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = value;
    }
}

// Load Recent Activity
async function loadRecentActivity() {
    try {
        const response = await api.wallet.getEarnings({ limit: 10 });
        const earnings = response.earnings || [];
        
        displayActivity(earnings);
    } catch (error) {
        console.error('Error loading activity:', error);
        displayActivity([]);
    }
}

// Display Activity
function displayActivity(earnings) {
    const list = document.getElementById('activityList');
    if (!list) return;

    if (earnings.length === 0) {
        list.innerHTML = '<p style="text-align: center; color: var(--gray-color); padding: 2rem;">No activity yet. Start taking surveys to earn!</p>';
        return;
    }

    list.innerHTML = earnings.map(earning => {
        const icon = earning.type === 'survey-completion' ? '✅' : earning.type === 'referral-bonus' ? '🎁' : '💰';
        const typeClass = 'earned';
        
        return `
            <div class="activity-item">
                <div class="activity-info">
                    <div class="activity-icon ${typeClass}">
                        ${icon}
                    </div>
                    <div class="activity-details">
                        <h4>${earning.description}</h4>
                        <p>${formatDate(earning.createdAt)} • ${earning.status}</p>
                    </div>
                </div>
                <span class="activity-amount positive">
                    +Rs. ${earning.amount.toLocaleString()}
                </span>
            </div>
        `;
    }).join('');
}

// Start Survey
async function startSurvey(surveyId) {
    try {
        const response = await api.surveys.start(surveyId);
        
        if (response.success) {
            currentSurvey = response.response;
            currentQuestionIndex = 0;
            surveyAnswers = [];
            
            document.getElementById('surveyModalTitle').textContent = currentSurvey.title;
            showQuestion();
            document.getElementById('surveyModal').classList.add('active');
        }
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// Show Question
function showQuestion() {
    const content = document.getElementById('surveyContent');
    if (!content || !currentSurvey?.questions) return;
    
    const question = currentSurvey.questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / currentSurvey.questions.length) * 100;

    content.innerHTML = `
        <div class="survey-progress">
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${progress}%"></div>
            </div>
            <p class="progress-text">Question ${currentQuestionIndex + 1} of ${currentSurvey.questions.length}</p>
        </div>
        <div class="question-container">
            <p class="question-text">${question.questionText}</p>
            <div class="options-list">
                ${question.options ? question.options.map((opt, i) => `
                    <label class="option-item">
                        <input type="${question.questionType === 'multiple-choice' ? 'checkbox' : 'radio'}" 
                               name="answer" 
                               value="${opt}" 
                               onchange="selectOption(this)">
                        <span>${opt}</span>
                    </label>
                `).join('') : `
                    <textarea id="textAnswer" rows="4" placeholder="Type your answer here..." style="width: 100%; padding: 1rem; border: 2px solid #e2e8f0; border-radius: 10px; font-family: inherit;"></textarea>
                `}
            </div>
        </div>
        <div class="survey-actions">
            ${currentQuestionIndex > 0 ? '<button class="btn-next" onclick="prevQuestion()" style="background: var(--gray-color);">Previous</button>' : ''}
            ${currentQuestionIndex < currentSurvey.questions.length - 1
                ? '<button class="btn-next" onclick="nextQuestion()" disabled id="nextBtn">Next</button>'
                : '<button class="btn-submit-survey" onclick="submitSurvey()" disabled id="submitBtn">Submit Survey</button>'
            }
        </div>
    `;
}

// Select Option
function selectOption(element) {
    // Handle checkbox (multiple choice)
    if (element.type === 'checkbox') {
        const submitBtn = document.getElementById('submitBtn');
        const nextBtn = document.getElementById('nextBtn');
        const checked = document.querySelectorAll('input[name="answer"]:checked');
        if (checked.length > 0) {
            if (nextBtn) nextBtn.disabled = false;
            if (submitBtn) submitBtn.disabled = false;
        }
        return;
    }
    
    // Handle radio (single choice)
    document.querySelectorAll('.option-item').forEach(item => item.classList.remove('selected'));
    element.closest('.option-item')?.classList.add('selected');

    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');
    if (nextBtn) nextBtn.disabled = false;
    if (submitBtn) submitBtn.disabled = false;
}

// Next Question
function nextQuestion() {
    const question = currentSurvey.questions[currentQuestionIndex];
    
    if (question.questionType === 'multiple-choice') {
        const checked = document.querySelectorAll('input[name="answer"]:checked');
        const answers = Array.from(checked).map(cb => cb.value);
        surveyAnswers.push(answers);
    } else if (question.questionType === 'text') {
        const textAnswer = document.getElementById('textAnswer')?.value;
        surveyAnswers.push(textAnswer || '');
    } else {
        const selected = document.querySelector('input[name="answer"]:checked');
        if (selected) {
            surveyAnswers.push(selected.value);
        }
    }
    
    currentQuestionIndex++;
    showQuestion();
}

// Previous Question
function prevQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        surveyAnswers.pop();
        showQuestion();
    }
}

// Submit Survey
async function submitSurvey() {
    // Get last answer
    const question = currentSurvey.questions[currentQuestionIndex];
    
    if (question.questionType === 'multiple-choice') {
        const checked = document.querySelectorAll('input[name="answer"]:checked');
        const answers = Array.from(checked).map(cb => cb.value);
        surveyAnswers.push(answers);
    } else if (question.questionType === 'text') {
        const textAnswer = document.getElementById('textAnswer')?.value;
        surveyAnswers.push(textAnswer || '');
    } else {
        const selected = document.querySelector('input[name="answer"]:checked');
        if (selected) {
            surveyAnswers.push(selected.value);
        }
    }

    try {
        const response = await api.surveys.submit(currentSurvey.surveyId, surveyAnswers);
        
        showNotification(response.message, 'success');
        closeSurveyModal();
        
        // Reload dashboard data
        setTimeout(() => {
            loadDashboard();
        }, 1000);
        
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// Close Survey Modal
function closeSurveyModal() {
    document.getElementById('surveyModal').classList.remove('active');
    currentSurvey = null;
    currentQuestionIndex = 0;
    surveyAnswers = [];
}

// Withdraw Modal Functions
function openWithdrawModal() {
    document.getElementById('withdrawModal').classList.add('active');
    loadWithdrawalMethods();
}

function closeWithdrawModal() {
    document.getElementById('withdrawModal').classList.remove('active');
}

// Load Withdrawal Methods
async function loadWithdrawalMethods() {
    try {
        const response = await api.withdrawals.getMethods();
        const methods = response.methods || [];
        
        displayWithdrawalMethods(methods);
    } catch (error) {
        console.error('Error loading methods:', error);
    }
}

// Display Withdrawal Methods
function displayWithdrawalMethods(methods) {
    const container = document.querySelector('.payment-methods');
    if (!container) return;

    container.innerHTML = methods.filter(m => m.available).map(method => `
        <div class="payment-option" onclick="selectPaymentMethod('${method.id}')">
            <div class="payment-icon">${method.icon}</div>
            <div>
                <h4>${method.name}</h4>
                <p style="color: var(--gray-color); font-size: 0.85rem;">
                    Min Rs. ${method.minAmount.toLocaleString()} • ${method.processingTime}
                </p>
            </div>
        </div>
    `).join('');
}

// Select Payment Method
let selectedPaymentMethod = null;

function selectPaymentMethod(methodId) {
    selectedPaymentMethod = methodId;
    
    document.querySelectorAll('.payment-option').forEach(opt => opt.classList.remove('selected'));
    event.currentTarget.classList.add('selected');
    
    document.getElementById('paymentMethod').value = methodId;
}

// Handle Withdraw Form
const withdrawForm = document.getElementById('withdrawForm');
if (withdrawForm) {
    withdrawForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const amount = parseFloat(document.getElementById('withdrawAmount').value);
        const paymentMethod = document.getElementById('paymentMethod').value;
        const account = document.getElementById('withdrawAccount').value;
        
        if (!amount || !paymentMethod || !account) {
            showNotification('Please fill in all fields', 'error');
            return;
        }
        
        try {
            const response = await api.withdrawals.create({
                amount,
                paymentMethod,
                paymentDetails: {
                    accountNumber: account,
                    accountTitle: currentUser?.firstName + ' ' + currentUser?.lastName
                }
            });
            
            showNotification(response.message, 'success');
            closeWithdrawModal();
            
            // Reload wallet data
            loadWalletData();
            
        } catch (error) {
            showNotification(error.message, 'error');
        }
    });
}

// Filter Surveys
function filterSurveys(filter) {
    document.querySelectorAll('.filter-tab').forEach(tab => tab.classList.remove('active'));
    event.target.classList.add('active');
    
    if (filter === 'all') {
        displaySurveys(surveysList);
    } else {
        const filtered = surveysList.filter(s => {
            if (filter === 'featured') return s.isFeatured;
            if (filter === 'new') return !s.isFeatured;
            if (filter === 'hot') return s.reward >= 200;
            return true;
        });
        displaySurveys(filtered);
    }
}

// Logout Function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        api.auth.logout();
    }
}

// Show History
function showHistory() {
    document.getElementById('history').scrollIntoView({ behavior: 'smooth' });
}

// Clear History
function clearHistory() {
    if (confirm('Clear activity history? This cannot be undone.')) {
        showNotification('History cleared', 'success');
    }
}

// Claim Daily Bonus
async function claimDailyBonus() {
    try {
        const response = await api.wallet.claimDailyBonus();
        showNotification(response.message, 'success');
        loadWalletData();
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// Add keyboard support for ESC to close modals
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeSurveyModal();
        closeWithdrawModal();
    }
});

console.log('✅ Dashboard loaded with backend integration');
