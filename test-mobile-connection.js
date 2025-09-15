const API_URL = 'https://whatsappordermanager-production.up.railway.app/api';

async function testMobileConnection() {
  console.log('📱 TESTING MOBILE APP CONNECTION\n');

  console.log('1️⃣ Health Check...');
  try {
    const health = await fetch(`${API_URL}/health`);
    const healthData = await health.json();
    console.log('✅ Server healthy:', healthData.status);
  } catch (error) {
    console.log('❌ Server unreachable:', error.message);
    return;
  }

  console.log('\n2️⃣ Testing /api/auth/login...');
  const loginData = {
    username: "alex", 
    password: "123456",
    storeId: 6
  };

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(loginData)
    });

    const result = await response.json();
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(result, null, 2));

    if (response.ok && result.success && result.token) {
      console.log('✅ Login successful!');
      console.log('📱 Mobile app should use: /api/auth/login');
    } else {
      console.log('❌ Login failed');
    }
  } catch (error) {
    console.log('❌ Error:', error.message);
  }
}

testMobileConnection().catch(console.error);