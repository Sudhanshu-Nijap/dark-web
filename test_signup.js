const axios = require('axios');

const signupTestOrg = async () => {
    // 🧱 FIXED TEST CREDENTIALS
    const testData = {
        username: 'admin@shadowecho.io',
        email: 'admin@shadowecho.io',
        password: 'ShadowEcho123!',
        organization: 'ShadowEcho_Labs',
        role: 'admin'
    };

    console.log(`📡 Attempting to register test account: ${testData.organization}...`);

    try {
        const response = await axios.post('http://localhost:5000/api/auth/register', {
            username: testData.username,
            email: testData.email,
            password: testData.password,
            organization: testData.organization,
            role: testData.role
        });

        console.log('✅ Registration Successful!');
        console.log('-------------------------------------------');
        console.log('Use these details to log in at the Dashboard:');
        console.log(`URL:      http://localhost:5173/login`);
        console.log(`Email:    ${testData.email}`);
        console.log(`Password: ${testData.password}`);
        console.log('-------------------------------------------');
        console.log('🚀 Redirecting focus to the local development mesh.');

    } catch (error) {
        // If the user already exists, it will still show the details for reference
        if (error.response?.data?.message?.includes('already exists')) {
            console.log('🧪 Test account already exists! You can log in with:');
            console.log(`Email:    ${testData.email}`);
            console.log(`Password: ${testData.password}`);
        } else {
            console.error('❌ Registration Failed:', error.response?.data?.message || error.message);
        }
    }
};

signupTestOrg();
