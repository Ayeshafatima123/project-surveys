/**
 * EasyPaisa Merchant API Integration
 * 
 * Setup Requirements:
 * 1. Register at https://easypaisa.com.pk/merchant-services
 * 2. Get Merchant ID, API Key, and Secret
 * 3. Complete KYC verification
 * 
 * API Docs: https://developer.easypaisa.com.pk/
 */

const crypto = require('crypto');
const axios = require('axios');
const dotenv = require('dotenv');

dotenv.config();

class EasyPaisaService {
    constructor() {
        // Sandbox configuration (for testing)
        this.sandbox = process.env.EASYPAISA_ENV !== 'production';
        this.baseUrl = this.sandbox
            ? 'https://core.sandbox.easypaisa.com.pk'
            : 'https://core.easypaisa.com.pk';
        
        // Merchant credentials
        this.merchantId = process.env.EASYPAISA_MERCHANT_ID;
        this.apiKey = process.env.EASYPAISA_API_KEY;
        this.secret = process.env.EASYPAISA_SECRET;
        
        // Verify credentials are set
        if (!this.merchantId || !this.apiKey) {
            console.warn('⚠️  EasyPaisa credentials not configured. Running in demo mode.');
            this.demoMode = true;
        } else {
            this.demoMode = false;
        }
    }

    /**
     * Generate signature for API requests
     */
    generateSignature(payload) {
        const data = typeof payload === 'object' 
            ? JSON.stringify(payload) 
            : payload;
        
        return crypto
            .createHmac('sha256', this.secret || 'demo_secret')
            .update(data + this.apiKey)
            .digest('hex');
    }

    /**
     * Send payment to user (Payout)
     * @param {Object} options - Payment details
     * @param {string} options.accountNumber - EasyPaisa number (03XXXXXXXXX)
     * @param {string} options.accountTitle - Account holder name
     * @param {number} options.amount - Amount to send
     * @param {string} options.transactionRef - Unique transaction reference
     */
    async sendPayment(options) {
        const { accountNumber, accountTitle, amount, transactionRef } = options;

        // Demo mode for testing without real API
        if (this.demoMode) {
            return this.simulatePayment(options);
        }

        try {
            const payload = {
                merchantId: this.merchantId,
                transactionRef: transactionRef,
                recipientNumber: accountNumber,
                recipientName: accountTitle,
                amount: Math.round(amount),
                currency: 'PKR',
                purpose: 'Salary Payment',
                timestamp: Date.now()
            };

            const signature = this.generateSignature(payload);

            const response = await axios.post(
                `${this.baseUrl}/api/v1/payout/send`,
                payload,
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Merchant-ID': this.merchantId,
                        'X-API-Key': this.apiKey,
                        'X-Signature': signature
                    }
                }
            );

            return {
                success: response.data.status === 'SUCCESS',
                transactionId: response.data.transactionId,
                reference: transactionRef,
                status: response.data.status === 'SUCCESS' ? 'completed' : 'pending',
                message: response.data.message,
                provider: 'easypaisa'
            };
        } catch (error) {
            console.error('EasyPaisa API Error:', error.response?.data || error.message);
            return {
                success: false,
                error: error.response?.data?.message || error.message,
                provider: 'easypaisa'
            };
        }
    }

    /**
     * Check transaction status
     */
    async checkTransactionStatus(transactionRef) {
        if (this.demoMode) {
            return {
                success: true,
                status: 'completed',
                transactionId: `EP-${transactionRef}`,
                message: 'Transaction completed (demo)'
            };
        }

        try {
            const payload = {
                merchantId: this.merchantId,
                transactionRef: transactionRef,
                timestamp: Date.now()
            };

            const signature = this.generateSignature(payload);

            const response = await axios.get(
                `${this.baseUrl}/api/v1/payout/status/${transactionRef}`,
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Merchant-ID': this.merchantId,
                        'X-API-Key': this.apiKey,
                        'X-Signature': signature
                    }
                }
            );

            return {
                success: response.data.status === 'SUCCESS',
                status: this.mapStatus(response.data.transactionStatus),
                transactionId: response.data.transactionId,
                message: response.data.message,
                provider: 'easypaisa'
            };
        } catch (error) {
            console.error('EasyPaisa Status Check Error:', error.message);
            return {
                success: false,
                error: error.message,
                provider: 'easypaisa'
            };
        }
    }

    /**
     * Simulate payment for demo/testing
     */
    async simulatePayment(options) {
        console.log('💚 [EasyPaisa Demo] Processing payment:', options);
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        // 95% success rate in demo
        const success = Math.random() > 0.05;

        return {
            success,
            transactionId: `EP-DEMO-${Date.now()}`,
            reference: options.transactionRef,
            status: success ? 'completed' : 'failed',
            message: success ? 'Payment successful (demo)' : 'Payment failed (demo)',
            provider: 'easypaisa',
            demo: true
        };
    }

    /**
     * Map EasyPaisa status to app status
     */
    mapStatus(epStatus) {
        const statusMap = {
            'SUCCESS': 'completed',
            'PENDING': 'processing',
            'FAILED': 'rejected',
            'PROCESSING': 'processing'
        };
        return statusMap[epStatus] || 'pending';
    }

    /**
     * Validate EasyPaisa phone number format
     */
    validateAccountNumber(accountNumber) {
        const pattern = /^03\d{9}$/;
        return pattern.test(accountNumber);
    }

    /**
     * Get merchant balance
     */
    async getBalance() {
        if (this.demoMode) {
            return {
                success: true,
                balance: 100000,
                currency: 'PKR',
                demo: true
            };
        }

        try {
            const payload = {
                merchantId: this.merchantId,
                timestamp: Date.now()
            };

            const signature = this.generateSignature(payload);

            const response = await axios.get(
                `${this.baseUrl}/api/v1/merchant/balance`,
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Merchant-ID': this.merchantId,
                        'X-API-Key': this.apiKey,
                        'X-Signature': signature
                    }
                }
            );

            return {
                success: true,
                balance: response.data.balance,
                currency: response.data.currency || 'PKR',
                lastUpdated: response.data.lastUpdated
            };
        } catch (error) {
            console.error('EasyPaisa Balance Check Error:', error.message);
            return {
                success: false,
                error: error.message
            };
        }
    }
}

module.exports = new EasyPaisaService();
