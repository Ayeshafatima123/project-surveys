/**
 * JazzCash Merchant API Integration
 * 
 * Setup Requirements:
 * 1. Register at https://sandbox.jazzcash.com.pk/
 * 2. Get Merchant ID, Password, and API Keys
 * 3. Configure sandbox for testing, then production
 * 
 * API Docs: https://developer.jazzcash.com.pk/
 */

const crypto = require('crypto');
const axios = require('axios');
const dotenv = require('dotenv');

dotenv.config();

class JazzCashService {
    constructor() {
        // Sandbox configuration (for testing)
        this.sandbox = process.env.JAZZCASH_ENV !== 'production';
        this.baseUrl = this.sandbox
            ? 'https://sandbox.merchant.jazzcash.com.pk/apis/v1'
            : 'https://merchant.jazzcash.com.pk/apis/v1';
        
        // Merchant credentials
        this.merchantId = process.env.JAZZCASH_MERCHANT_ID;
        this.password = process.env.JAZZCASH_PASSWORD;
        this.apiKey = process.env.JAZZCASH_API_KEY;
        
        console.log('[JazzCash] Config check:', {
            hasId: !!this.merchantId,
            hasPassword: !!this.password,
            hasApiKey: !!this.apiKey
        });
        
        // Verify credentials are set - if ANY is missing, use demo mode
        if (!this.merchantId || !this.password || !this.apiKey) {
            console.warn('⚠️  JazzCash credentials not configured. Running in demo mode.');
            this.demoMode = true;
        } else {
            this.demoMode = false;
        }
        
        console.log('[JazzCash] demoMode:', this.demoMode);
    }

    /**
     * Generate secure hash for API requests
     */
    generateHash(data) {
        const sortedData = Object.keys(data)
            .sort()
            .map(key => `${key}=${data[key]}`)
            .join('&');
        
        return crypto
            .createHmac('sha256', this.apiKey || 'demo_key')
            .update(sortedData)
            .digest('hex')
            .toUpperCase();
    }

    /**
     * Send payment to user (Disbursement)
     * @param {Object} options - Payment details
     * @param {string} options.accountNumber - JazzCash number (03XXXXXXXXX)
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
            const requestData = {
                merchantid: this.merchantId,
                submerchantid: '',
                version: '1.1',
                txnsubtimestamp: new Date().toISOString().replace(/[-:T.]/g, '').slice(0, 14),
                txntype: 'DW', // Disbursement
                txnref: transactionRef,
                sendtoaccountnumber: accountNumber,
                sendtoaccounttitle: accountTitle,
                amount: Math.round(amount),
                currency: 'PKR'
            };

            requestData.checksum = this.generateHash(requestData);

            const response = await axios.post(
                `${this.baseUrl}/disbursement`,
                requestData,
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Basic ${Buffer.from(`${this.merchantId}:${this.password}`).toString('base64')}`
                    }
                }
            );

            return {
                success: response.data.responseCode === '000',
                transactionId: response.data.transactionid,
                reference: transactionRef,
                status: response.data.responseCode === '000' ? 'completed' : 'pending',
                message: response.data.responseMessage,
                provider: 'jazzcash'
            };
        } catch (error) {
            console.error('JazzCash API Error:', error.response?.data || error.message);
            return {
                success: false,
                error: error.response?.data?.responseMessage || error.message,
                provider: 'jazzcash'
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
                transactionId: `JC-${transactionRef}`,
                message: 'Transaction completed (demo)'
            };
        }

        try {
            const requestData = {
                merchantid: this.merchantId,
                version: '1.1',
                txnref: transactionRef
            };

            requestData.checksum = this.generateHash(requestData);

            const response = await axios.post(
                `${this.baseUrl}/transaction-status`,
                requestData,
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Basic ${Buffer.from(`${this.merchantId}:${this.password}`).toString('base64')}`
                    }
                }
            );

            return {
                success: response.data.responseCode === '000',
                status: this.mapStatus(response.data.transactionstatus),
                transactionId: response.data.transactionid,
                message: response.data.responseMessage,
                provider: 'jazzcash'
            };
        } catch (error) {
            console.error('JazzCash Status Check Error:', error.message);
            return {
                success: false,
                error: error.message,
                provider: 'jazzcash'
            };
        }
    }

    /**
     * Simulate payment for demo/testing
     */
    async simulatePayment(options) {
        console.log('📱 [JazzCash Demo] Processing payment:', options);
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        // 95% success rate in demo
        const success = Math.random() > 0.05;

        return {
            success,
            transactionId: `JC-DEMO-${Date.now()}`,
            reference: options.transactionRef,
            status: success ? 'completed' : 'failed',
            message: success ? 'Payment successful (demo)' : 'Payment failed (demo)',
            provider: 'jazzcash',
            demo: true
        };
    }

    /**
     * Map JazzCash status to app status
     */
    mapStatus(jcStatus) {
        const statusMap = {
            'Success': 'completed',
            'Pending': 'processing',
            'Failed': 'rejected',
            'In Process': 'processing'
        };
        return statusMap[jcStatus] || 'pending';
    }

    /**
     * Validate JazzCash phone number format
     */
    validateAccountNumber(accountNumber) {
        const pattern = /^03\d{9}$/;
        return pattern.test(accountNumber);
    }
}

module.exports = new JazzCashService();
