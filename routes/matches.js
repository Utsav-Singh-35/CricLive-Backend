const express = require('express');
const router = express.Router();
const cricketAPI = require('../services/cricketAPI');
const Match = require('../models/Match');
const connectDB = require('../config/database');

// Initialize DB connection
connectDB();

// GET /api/matches/live
router.get('/live', async (req, res) => {
  try {
    console.log('Fetching live matches...');
    const data = await cricketAPI.getCurrentMatches();
    console.log('API Response:', data ? 'Success' : 'No data');
    
    if (data && data.data) {
      const liveMatches = data.data.filter(match => 
        match.status && !match.status.toLowerCase().includes('match not started')
      );
      
      console.log(`Found ${liveMatches.length} live matches`);
      
      res.json({
        success: true,
        data: liveMatches,
        count: liveMatches.length
      });
    } else {
      res.json({
        success: true,
        data: [],
        count: 0
      });
    }
  } catch (error) {
    console.error('Live matches error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch live matches',
      message: error.message
    });
  }
});

// GET /api/matches/upcoming
router.get('/upcoming', async (req, res) => {
  try {
    const data = await cricketAPI.getCurrentMatches();
    
    if (data && data.data) {
      const upcomingMatches = data.data.filter(match => 
        match.status && match.status.toLowerCase().includes('match not started')
      );
      
      res.json({
        success: true,
        data: upcomingMatches,
        count: upcomingMatches.length
      });
    } else {
      res.json({
        success: true,
        data: [],
        count: 0
      });
    }
  } catch (error) {
    console.error('Upcoming matches error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch upcoming matches',
      message: error.message
    });
  }
});

// GET /api/matches/recent
router.get('/recent', async (req, res) => {
  try {
    // Try to get from database first
    if (Match.db && Match.db.readyState === 1) {
      const recentMatches = await Match.find({
        matchEnded: true
      })
      .sort({ dateTimeGMT: -1 })
      .limit(10);
      
      if (recentMatches.length > 0) {
        return res.json({
          success: true,
          data: recentMatches,
          count: recentMatches.length,
          source: 'database'
        });
      }
    }
    
    // Fallback to API
    const data = await cricketAPI.getCurrentMatches();
    
    if (data && data.data) {
      const completedMatches = data.data.filter(match => 
        match.status && (
          match.status.toLowerCase().includes('won') ||
          match.status.toLowerCase().includes('match ended')
        )
      );
      
      res.json({
        success: true,
        data: completedMatches,
        count: completedMatches.length,
        source: 'api'
      });
    } else {
      res.json({
        success: true,
        data: [],
        count: 0
      });
    }
  } catch (error) {
    console.error('Recent matches error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch recent matches',
      message: error.message
    });
  }
});

// GET /api/matches/:matchId
router.get('/:matchId', async (req, res) => {
  try {
    const { matchId } = req.params;
    
    if (!matchId) {
      return res.status(400).json({
        success: false,
        error: 'Match ID is required'
      });
    }
    
    const data = await cricketAPI.getMatchInfo(matchId);
    
    if (data && data.data) {
      // Store completed match in database
      if (Match.db && Match.db.readyState === 1 && data.data.matchEnded) {
        try {
          await Match.findOneAndUpdate(
            { matchId: matchId },
            { ...data.data, matchId },
            { upsert: true, new: true }
          );
        } catch (dbError) {
          console.error('Database save error:', dbError);
        }
      }
      
      res.json({
        success: true,
        data: data.data
      });
    } else {
      res.status(404).json({
        success: false,
        error: 'Match not found'
      });
    }
  } catch (error) {
    console.error('Match details error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch match details',
      message: error.message
    });
  }
});

module.exports = router;