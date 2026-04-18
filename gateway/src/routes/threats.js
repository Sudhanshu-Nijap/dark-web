const express = require('express');
const Threat = require('../models/Threat');
const SearchTask = require('../models/SearchTask');
const { authMiddleware } = require('../middleware/auth');
const axios = require('axios');

const router = express.Router();

// Get all threats (Authenticated)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { org, category, min_risk } = req.query;
    let query = {};
    
    if (org) query.organization = org;
    if (category) query.threat_category = category;
    if (min_risk) query.risk_score = { $gte: parseInt(min_risk) };

    const threats = await Threat.find(query).sort({ created_at: -1 }).limit(100);
    res.json(threats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get Mission History (Authenticated)
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const history = await SearchTask.find().sort({ timestamp: -1 }).limit(50);
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete Mission History Item (Authenticated)
router.delete('/history/:id', authMiddleware, async (req, res) => {
  try {
    const { Types } = require('mongoose');
    const missionId = req.params.id;
    
    if (!Types.ObjectId.isValid(missionId)) {
      console.error(`[GATEWAY] Purge FAILED: Invalid ID Format: ${missionId}`);
      return res.status(400).json({ message: 'Invalid mission ID format' });
    }

    console.log(`[GATEWAY] Attempting Purge for Mission: ${missionId}`);
    
    // Explicitly delete by ObjectId
    const result = await SearchTask.deleteOne({ _id: new Types.ObjectId(missionId) });
    
    if (result.deletedCount === 0) {
      console.warn(`[GATEWAY] Purge FAILED: Mission ${missionId} not found in DB`);
      return res.status(404).json({ message: 'Mission not found' });
    }

    console.log(`[GATEWAY] Purge SUCCESS: Mission ${missionId} removed`);
    res.json({ message: 'Mission purged from intelligence log' });
  } catch (error) {
    console.error(`[GATEWAY] Purge ERROR for ${req.params.id}:`, error.message);
    res.status(500).json({ message: error.message });
  }
});

// Trigger a new scrape (Proxy to n8n Webhook or FastAPI)
router.post('/scrape', authMiddleware, async (req, res) => {
  try {
    const { query, deep_scrape, organization } = req.body;
    
    // 1. Forward directly to FastAPI Scraper Backend (Bypassing n8n)
    const backend_url = process.env.BACKEND_URL || 'http://localhost:8000';
    const scraper_response = await axios.post(`${backend_url}/scrape`, {
      query,
      deep_scrape,
      organization,
      max_pages: 5
    });

    // 2. Save to Mission Log (SearchTask History)
    const mission = new SearchTask({
      query,
      organization: organization || 'Internal',
      status: 'dispatched'
    });
    await mission.save();

    res.json({ 
      message: 'Scrape mission dispatched to engine', 
      task_id: scraper_response.data.task_id,
      mission_id: mission._id
    });
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({ 
        message: 'Intelligence Engine (FastAPI) is offline', 
        error: 'Please ensure the backend is started on port 8000' 
      });
    }
    res.status(500).json({ message: 'Failed to trigger scraper', error: error.message });
  }
});

// Trigger V8 Modular Mission (Step 6 Alignment)
router.post('/v8/scan', authMiddleware, async (req, res) => {
  try {
    const { query, organization } = req.body;
    const backend_url = process.env.BACKEND_URL || 'http://localhost:8000';
    
    console.log(`[GATEWAY] Dispatching V8 Mission: ${query}`);
    
    const scraper_response = await axios.post(`${backend_url}/api/v8/scan`, {
      query,
      organization: organization || 'Internal'
    });

    // Save to Mission Log
    const mission = new SearchTask({
      query,
      organization: organization || 'Internal',
      status: 'v8_dispatched'
    });
    await mission.save();

    res.json({ 
      message: 'V8 Intelligence mission dispatched', 
      results: scraper_response.data,
      mission_id: mission._id
    });
  } catch (error) {
    console.error('[GATEWAY] V8 Mission FAILED:', error.message);
    res.status(500).json({ message: 'V8 Intelligence Engine Error', error: error.message });
  }
});

// Store a threat (Internal endpoint for n8n/Backend)
router.post('/internal/store', async (req, res) => {
  try {
    const threatData = req.body;
    const threat = new Threat(threatData);
    await threat.save();
    res.status(201).json(threat);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
