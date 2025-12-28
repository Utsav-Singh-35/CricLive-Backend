const express = require('express');
const router = express.Router();
const cricketAPI = require('../services/cricketAPI');

// GET /api/teams
router.get('/', async (req, res) => {
  try {
    const data = await cricketAPI.getTeams();
    
    if (data && data.data) {
      res.json({
        success: true,
        data: data.data,
        count: data.data.length
      });
    } else {
      res.json({
        success: true,
        data: [],
        count: 0
      });
    }
  } catch (error) {
    console.error('Teams list error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch teams list',
      message: error.message
    });
  }
});

// GET /api/teams/:teamId
router.get('/:teamId', async (req, res) => {
  try {
    const { teamId } = req.params;
    
    if (!teamId) {
      return res.status(400).json({
        success: false,
        error: 'Team ID is required'
      });
    }
    
    const data = await cricketAPI.getTeamInfo(teamId);
    
    if (data && data.data) {
      res.json({
        success: true,
        data: data.data
      });
    } else {
      res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }
  } catch (error) {
    console.error('Team details error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch team details',
      message: error.message
    });
  }
});

module.exports = router;