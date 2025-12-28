const express = require('express');
const router = express.Router();
const cricketAPI = require('../services/cricketAPI');
const Player = require('../models/Player');
const connectDB = require('../config/database');

// Initialize DB connection
connectDB();

// GET /api/players/:playerId
router.get('/:playerId', async (req, res) => {
  try {
    const { playerId } = req.params;
    
    if (!playerId) {
      return res.status(400).json({
        success: false,
        error: 'Player ID is required'
      });
    }
    
    const data = await cricketAPI.getPlayerInfo(playerId);
    
    if (data && data.data) {
      res.json({
        success: true,
        data: data.data
      });
    } else {
      res.status(404).json({
        success: false,
        error: 'Player not found'
      });
    }
  } catch (error) {
    console.error('Player details error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch player details',
      message: error.message
    });
  }
});

// GET /api/players/:playerId/history
router.get('/:playerId/history', async (req, res) => {
  try {
    const { playerId } = req.params;
    
    if (!playerId) {
      return res.status(400).json({
        success: false,
        error: 'Player ID is required'
      });
    }
    
    // Try to get from database first
    if (Player.db && Player.db.readyState === 1) {
      const playerHistory = await Player.findOne({ playerId });
      
      if (playerHistory && playerHistory.recentMatches.length > 0) {
        return res.json({
          success: true,
          data: {
            player: playerHistory,
            recentMatches: playerHistory.recentMatches
          },
          source: 'database'
        });
      }
    }
    
    // Fallback to API
    const data = await cricketAPI.getPlayerInfo(playerId);
    
    if (data && data.data) {
      res.json({
        success: true,
        data: {
          player: data.data,
          recentMatches: []
        },
        source: 'api',
        message: 'Historical data not available. Consider storing player match history in database.'
      });
    } else {
      res.status(404).json({
        success: false,
        error: 'Player not found'
      });
    }
  } catch (error) {
    console.error('Player history error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch player history',
      message: error.message
    });
  }
});

// POST /api/players/:playerId/history (for storing match performance)
router.post('/:playerId/history', async (req, res) => {
  try {
    const { playerId } = req.params;
    const { matchId, date, opponent, runs, wickets, performance } = req.body;
    
    if (!Player.db || Player.db.readyState !== 1) {
      return res.status(503).json({
        success: false,
        error: 'Database not available'
      });
    }
    
    const player = await Player.findOneAndUpdate(
      { playerId },
      {
        $push: {
          recentMatches: {
            matchId,
            date: new Date(date),
            opponent,
            runs: runs || 0,
            wickets: wickets || 0,
            performance
          }
        }
      },
      { upsert: true, new: true }
    );
    
    res.json({
      success: true,
      data: player,
      message: 'Player history updated successfully'
    });
  } catch (error) {
    console.error('Player history update error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update player history',
      message: error.message
    });
  }
});

module.exports = router;