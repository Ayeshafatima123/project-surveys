/**
 * SurveyHub API Client
 * Real backend integration for all frontend pages
 */

class SurveyHubAPI {
    constructor() {
        this.baseURL = 'http://localhost:5000/api';
        this.token = localStorage.getItem('authToken') || null;
        this.user = null;
    }

    // Set authentication token
    setToken(token) {
        this.token = token;
        if (token) {
            localStorage.setItem('authToken', token);
        } else {
            localStorage.removeItem('authToken');
        }
    }

    // Get headers with auth
    getHeaders() {
        const headers = {
            'Content-Type': 'application/json'
        };
        
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }
        
        return headers;
    }

    // Generic request handler
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        
        try {
            const response = await fetch(url, {
                ...options,
                headers: {
                    ...this.getHeaders(),
                    ...options.headers
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Request failed');
            }

            return data;
        } catch (error) {
            console.error(`API Error (${endpoint}):`, error.message);
            throw error;
        }
    }

    // Check if backend is available
    async checkHealth() {
        try {
            const response = await this.request('/health');
            return {
                available: true,
                data: response
            };
        } catch (error) {
            return {
                available: false,
                error: error.message
            };
        }
    }

    // ============ AUTH ============
    
    // Register new user
    async register(userData) {
        const response = await this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
        
        if (response.token) {
            this.setToken(response.token);
            this.user = response.user;
        }
        
        return response;
    }

    // Login
    async login(credentials) {
        const response = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials)
        });
        
        if (response.token) {
            this.setToken(response.token);
            this.user = response.user;
        }
        
        return response;
    }

    // Logout
    logout() {
        this.setToken(null);
        this.user = null;
        window.location.href = 'index.html';
    }

    // Get current user profile
    async getProfile() {
        const response = await this.request('/auth/me');
        this.user = response.user;
        return response;
    }

    // ============ SURVEYS ============
    
    // Get all available surveys
    async getSurveys() {
        return await this.request('/surveys');
    }

    // Get single survey by ID
    async getSurvey(id) {
        return await this.request(`/surveys/${id}`);
    }

    // Submit survey completion
    async submitSurvey(surveyId, answers) {
        return await this.request(`/surveys/${surveyId}/submit`, {
            method: 'POST',
            body: JSON.stringify({ answers })
        });
    }

    // Get completed surveys
    async getCompletedSurveys() {
        return await this.request('/surveys/completed');
    }

    // ============ WALLET ============
    
    // Get wallet balance
    async getWallet() {
        return await this.request('/wallet');
    }

    // Get transaction history
    async getTransactions(limit = 20) {
        return await this.request(`/wallet/transactions?limit=${limit}`);
    }

    // ============ WITHDRAWALS ============
    
    // Get available withdrawal methods
    async getWithdrawalMethods() {
        return await this.request('/withdrawals/methods');
    }

    // Create withdrawal request
    async createWithdrawal(withdrawalData) {
        return await this.request('/withdrawals', {
            method: 'POST',
            body: JSON.stringify(withdrawalData)
        });
    }

    // Get withdrawal history
    async getWithdrawals(status = '', limit = 20) {
        const params = new URLSearchParams({ status, limit });
        return await this.request(`/withdrawals?${params}`);
    }

    // Cancel pending withdrawal
    async cancelWithdrawal(id) {
        return await this.request(`/withdrawals/${id}/cancel`, {
            method: 'POST'
        });
    }

    // ============ ADMIN ============
    
    // Get all withdrawals (admin only)
    async getAllWithdrawals(options = {}) {
        const params = new URLSearchParams(options);
        return await this.request(`/admin/withdrawals?${params}`);
    }

    // Approve withdrawal (admin only)
    async approveWithdrawal(id) {
        return await this.request(`/admin/withdrawals/${id}/approve`, {
            method: 'POST'
        });
    }

    // Reject withdrawal (admin only)
    async rejectWithdrawal(id, reason) {
        return await this.request(`/admin/withdrawals/${id}/reject`, {
            method: 'POST',
            body: JSON.stringify({ reason })
        });
    }

    // Get withdrawal statistics (admin only)
    async getWithdrawalStats() {
        return await this.request('/admin/withdrawals/stats/summary');
    }

    // ============ UTILITY ============
    
    // Check if user is authenticated
    isAuthenticated() {
        return !!this.token;
    }

    // Require authentication (redirect if not logged in)
    requireAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = 'login.html';
            return false;
        }
        return true;
    }

    // Initialize app
    async init() {
        const health = await this.checkHealth();
        
        if (health.available) {
            console.log('✅ Connected to SurveyHub Backend');
            
            if (this.token) {
                try {
                    await this.getProfile();
                    console.log('👤 Logged in as:', this.user?.email);
                } catch (error) {
                    console.log('⚠️  Invalid token, clearing...');
                    this.setToken(null);
                }
            }
        } else {
            console.warn('⚠️  Backend not available, running in demo mode');
        }
        
        return health.available;
    }
}

// Create global API instance
const api = new SurveyHubAPI();

// Auto-initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    api.init().then(connected => {
        if (connected) {
            document.body.classList.add('backend-connected');
        } else {
            document.body.classList.add('backend-disconnected');
        }
    });
});
