const axios = require('axios');
const jwt = require('jsonwebtoken');

// 🛡️ ShadowEcho V8 Linkage Verification (Asynchronous Mission Pipeline)
const GATEWAY_URL = 'http://localhost:5000';
const JWT_SECRET = 'shadowecho_secret_key'; 

async function verifyLinkage() {
  console.log('═'.repeat(60));
  console.log(' 🛰️ SHADOWECHO V8 LINKAGE TEST: DISPATCHING MISSION...');
  console.log('═'.repeat(60));

  try {
    // 1. Generate Mock Token
    const token = jwt.sign(
      { id: 'v8_test_agent', role: 'admin' },
      JWT_SECRET,
      { expiresIn: '1h' }
    );
    console.log('[+] AUTH: High-Tunnel Secret signed successfully');

    // 2. Dispatch V8 Mission
    console.log('[+] LINK: Dispatching V8 Mission: "youtube" to ' + GATEWAY_URL);
    const response = await axios.post(`${GATEWAY_URL}/api/threats/v8/scan`, 
      { query: 'youtube', organization: 'Internal_Test' },
      { 
        headers: { 'Authorization': `Bearer ${token}` },
        timeout: 60000 // 60s Buffer for V8 Dispatch
      }
    );

    console.log('[+] RESPONSE: Node handshaked, Mission Accepted');
    console.log('═'.repeat(60));

    const { status, message, organization, timestamp } = response.data.results;
    
    console.log(` 🎯 MISSION TARGET: ${organization}`);
    console.log(` 🚀 STATUS:         ${status.toUpperCase()}`);
    console.log(` 📝 MESSAGE:        ${message}`);
    console.log(` 🕒 TIMESTAMP:      ${new Date(timestamp).toLocaleTimeString()}`);
    
    console.log('═'.repeat(60));
    console.log(' ✅ LINKAGE VERIFIED: V8 ASYNC PIPELINE OPERATIONAL');
    console.log('   (Intel will appear on Dashboard as background workers complete)');
    console.log('═'.repeat(60));

  } catch (error) {
    console.error(' ❌ LINKAGE FAILED:', error.message);
    if (error.response) {
      console.error(' [GATEWAY DEBUG]:', error.response.status, error.response.data);
    }
  }
}

verifyLinkage();
