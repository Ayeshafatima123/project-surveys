/**
 * Payment Gateway Test Script
 * Run this to test JazzCash and EasyPaisa integration
 * 
 * Usage: node test-payment-gateway.js
 */

const paymentGateway = require('./services/paymentGateways');

console.log('🧪 Payment Gateway Integration Test\n');
console.log('=' .repeat(50));

// Test 1: Get available providers
console.log('\n📋 Test 1: Get Available Providers');
const providers = paymentGateway.getProviders();
console.log('Providers:', JSON.stringify(providers, null, 2));

// Test 2: Validate account numbers
console.log('\n✅ Test 2: Account Number Validation');
const testNumbers = {
    jazzcash: ['03001234567', '03211234567', '12345', '0300123456'],
    easypaisa: ['03001234567', '03211234567', '12345']
};

for (const [provider, numbers] of Object.entries(testNumbers)) {
    console.log(`\n${provider.toUpperCase()}:`);
    numbers.forEach(num => {
        const isValid = paymentGateway.validateAccount(provider, num);
        console.log(`  ${num}: ${isValid ? '✅ Valid' : '❌ Invalid'}`);
    });
}

// Test 3: Process withdrawal (Demo mode)
console.log('\n💰 Test 3: Process Withdrawal (Demo Mode)');

async function testWithdrawals() {
    const testCases = [
        {
            provider: 'jazzcash',
            data: {
                accountNumber: '03001234567',
                accountTitle: 'Ahmed Khan',
                amount: 5000,
                transactionRef: `TEST-JC-${Date.now()}`
            }
        },
        {
            provider: 'easypaisa',
            data: {
                accountNumber: '03211234567',
                accountTitle: 'Fatima Ali',
                amount: 3000,
                transactionRef: `TEST-EP-${Date.now()}`
            }
        },
        {
            provider: 'bank-transfer',
            data: {
                accountNumber: 'PK1234567890',
                accountTitle: 'Hassan Raza',
                amount: 10000,
                transactionRef: `TEST-BT-${Date.now()}`
            }
        }
    ];

    for (const test of testCases) {
        console.log(`\nProcessing ${test.provider.toUpperCase()} withdrawal...`);
        try {
            const result = await paymentGateway.processWithdrawal(
                test.provider,
                test.data
            );
            console.log('Result:', JSON.stringify(result, null, 2));
            
            if (result.success) {
                console.log(`✅ ${test.provider} withdrawal successful!`);
            } else {
                console.log(`⚠️ ${test.provider} withdrawal: ${result.error || result.message}`);
            }
        } catch (error) {
            console.log(`❌ Error: ${error.message}`);
        }
    }

    // Test 4: Get provider status
    console.log('\n📊 Test 4: Provider Status');
    const status = await paymentGateway.getProviderStatus();
    console.log('Status:', JSON.stringify(status, null, 2));

    console.log('\n' + '='.repeat(50));
    console.log('✅ All tests completed!\n');
    console.log('Note: Tests ran in DEMO mode (no real money transferred)');
    console.log('To enable real payments, configure credentials in .env file\n');
}

testWithdrawals().catch(console.error);
