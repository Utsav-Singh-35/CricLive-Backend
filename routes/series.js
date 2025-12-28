const express = require('express');
const router = express.Router();
const cricketAPI = require('../services/cricketAPI');

// GET /api/series
router.get('/', async (req, res) => {
  try {
    const data = await cricketAPI.getSeries();
    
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
    console.error('Series list error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch series list',
      message: error.message
    });
  }
});

// GET /api/series/:seriesId
router.get('/:seriesId', async (req, res) => {
  try {
    const { seriesId } = req.params;
    
    if (!seriesId) {
      return res.status(400).json({
        success: false,
        error: 'Series ID is required'
      });
    }
    
    const data = await cricketAPI.getSeriesInfo(seriesId);
    
    if (data && data.data) {
      res.json({
        success: true,
        data: data.data
      });
    } else {
      res.status(404).json({
        success: false,
        error: 'Series not found'
      });
    }
  } catch (error) {
    console.error('Series details error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch series details',
      message: error.message
    });
  }
});

module.exports = router;