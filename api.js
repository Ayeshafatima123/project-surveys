// SurveyHub API Integration
const API_BASE_URL = 'http://localhost:5000/api';

// API Helper Functions
const api = {
    // Make authenticated request
    async request(endpoint, options = {}) {
        const token = localStorage.getItem('token');
        
        const config = {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` }),
                ...options.headers
            }
        };

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Something went wrong');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    // Auth APIs
    auth: {
        async register(userData) {
            const data = await api.request('/auth/register', {
                method: 'POST',
                body: JSON.stringify(userData)
            });
            if (data.token) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
            }
            return data;
        },

        async login(credentials) {
            const data = await api.request('/auth/login', {
                method: 'POST',
                body: JSON.stringify(credentials)
            });
            if (data.token) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
            }
            return data;
        },

        async logout() {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = 'index.html';
        },

        async getCurrentUser() {
            return await api.request('/auth/me');
        },

        async updateProfile(profileData) {
            return await api.request('/auth/updateprofile', {
                method: 'PUT',
                body: JSON.stringify(profileData)
            });
        }
    },

    // Survey APIs
    surveys: {
        async getAll(filters = {}) {
            const params = new URLSearchParams(filters).toString();
            return await api.request(`/surveys?${params}`);
        },

        async getById(id) {
            return await api.request(`/surveys/${id}`);
        },

        async start(id) {
            return await api.request(`/surveys/${id}/start`, {
                method: 'POST'
            });
        },

        async submit(id, answers) {
            return await api.request(`/surveys/${id}/submit`, {
                method: 'POST',
                body: JSON.stringify({ answers })
            });
        },

        async getMySurveys(status) {
            const params = status ? `?status=${status}` : '';
            return await api.request(`/surveys/user/my-surveys${params}`);
        }
    },

    // Wallet APIs
    wallet: {
        async getBalance() {
            return await api.request('/wallet');
        },

        async getEarnings(filters = {}) {
            const params = new URLSearchParams(filters).toString();
            return await api.request(`/wallet/earnings?${params}`);
        },

        async getStats() {
            return await api.request('/wallet/stats');
        },

        async claimDailyBonus() {
            return await api.request('/wallet/claim-bonus', {
                method: 'POST'
            });
        }
    },

    // Withdrawal APIs
    withdrawals: {
        async getMethods() {
            return await api.request('/withdrawals/methods');
        },

        async getHistory() {
            return await api.request('/withdrawals');
        },

        async create(withdrawalData) {
            return await api.request('/withdrawals', {
                method: 'POST',
                body: JSON.stringify(withdrawalData)
            });
        },

        async cancel(id) {
            return await api.request(`/withdrawals/${id}/cancel`, {
                method: 'POST'
            });
        }
    },

    // User APIs
    users: {
        async getProfile() {
            return await api.request('/users/profile');
        },

        async getStats() {
            return await api.request('/users/stats');
        },

        async getReferrals() {
            return await api.request('/users/referrals');
        },

        async addPaymentMethod(methodData) {
            return await api.request('/users/payment-methods', {
                method: 'POST',
                body: JSON.stringify(methodData)
            });
        },

        async removePaymentMethod(id) {
            return await api.request(`/users/payment-methods/${id}`, {
                method: 'DELETE'
            });
        }
    }
};

// Helper Functions
function isLoggedIn() {
    return !!localStorage.getItem('token');
}

function getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
}

function requireAuth() {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

function formatCurrency(amount) {
    return `Rs. ${amount.toLocaleString()}`;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-PK', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        border-radius: 10px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;

    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Export for use in other files
window.api = api;
window.isLoggedIn = isLoggedIn;
window.getCurrentUser = getCurrentUser;
window.requireAuth = requireAuth;
window.formatCurrency = formatCurrency;
window.showNotification = showNotification;

console.log('✅ SurveyHub API initialized');
