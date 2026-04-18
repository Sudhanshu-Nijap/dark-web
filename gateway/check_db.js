const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '.env') });

const SearchTask = require('./src/models/SearchTask');

async function checkIds() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const tasks = await SearchTask.find({}, '_id query').limit(10);
    console.log('--- MISSION LOGS IN DB ---');
    if (tasks.length === 0) {
      console.log('EMPTY: No missions found in SearchTask collection');
    }
    tasks.forEach(t => {
      console.log(`ID: ${t._id} | Query: ${t.query}`);
    });
    
    // Check for specifically the one the user tried
    const targetId = '69d3d725c3955f0b9ba7395a';
    const exists = await SearchTask.findById(targetId);
    console.log('\n--- TARGET SEARCH ---');
    console.log(`Target ID ${targetId} exists? ${!!exists}`);

    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

checkIds();
