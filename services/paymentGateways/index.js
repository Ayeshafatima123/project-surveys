/**
 * Payment Gateway Service
 * Central manager for all payment providers
 */

const jazzcash = require('./jazzcash');
const easypaisa = require('./easypaisa');

class PaymentGatewayService {
    /**
     * Get available payment providers
     */
    getProviders() {
        return {
            jazzcash: {
                name: 'JazzCash',
                icon: '📱',
                enabled: true,
                sandbox: jazzcash.sandbox,
                demoMode: jazzcash.demoMode
            },
            easypaisa: {
                name: 'EasyPaisa',
                icon: '💚',
                enabled: true,
                sandbox: easypaisa.sandbox,
                demoMode: easypaisa.demoMode
            }
        };
    }

    /**
     * Process withdrawal payment
     * @param {string} provider - Payment provider (jazzcash|easypaisa)
     * @param {Object} withdrawalData - Withdrawal details
     */
    async processWithdrawal(provider, withdrawalData) {
        const { accountNumber, accountTitle, amount, transactionRef } = withdrawalData;

        switch (provider.toLowerCase()) {
            case 'jazzcash':
                return await jazzcash.sendPayment({
                    accountNumber,
                    accountTitle,
                    amount,
                    transactionRef
                });

            case 'easypaisa':
                return await easypaisa.sendPayment({
                    accountNumber,
                    accountTitle,
                    amount,
                    transactionRef
                });

            case 'paypal':
                // PayPal integration would go here
                return {
                    success: false,
                    error: 'PayPal integration coming soon',
                    provider: 'paypal'
                };

            case 'bank-transfer':
                // Bank transfer requires manual processing
                return {
                    success: true,
                    status: 'pending',
                    message: 'Bank transfer requires manual processing',
                    provider: 'bank-transfer'
                };

            default:
                return {
                    success: false,
                    error: 'Invalid payment provider'
                };
        }
    }

    /**
     * Check transaction status
     * @param {string} provider - Payment provider
     * @param {string} transactionRef - Transaction reference
     */
    async checkStatus(provider, transactionRef) {
        switch (provider.toLowerCase()) {
            case 'jazzcash':
                return await jazzcash.checkTransactionStatus(transactionRef);
            case 'easypaisa':
                return await easypaisa.checkTransactionStatus(transactionRef);
            default:
                return {
                    success: false,
                    error: 'Provider not supported for status check'
                };
        }
    }

    /**
     * Validate account number for provider
     */
    validateAccount(provider, accountNumber) {
        switch (provider.toLowerCase()) {
            case 'jazzcash':
                return jazzcash.validateAccountNumber(accountNumber);
            case 'easypaisa':
                return easypaisa.validateAccountNumber(accountNumber);
            default:
                return true; // No validation for other providers
        }
    }

    /**
     * Get provider status and health
     */
    async getProviderStatus() {
        const providers = this.getProviders();
        const status = {};

        for (const [key, provider] of Object.entries(providers)) {
            status[key] = {
                ...provider,
                healthy: true,
                lastChecked: new Date().toISOString()
            };
        }

        return status;
    }
}

module.exports = new PaymentGatewayService();
