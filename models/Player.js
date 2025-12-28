const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
  playerId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  country: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['Batsman', 'Bowler', 'All-rounder', 'Wicket-keeper']
  },
  battingStyle: String,
  bowlingStyle: String,
  placeOfBirth: String,
  dateOfBirth: Date,
  stats: {
    matches: Number,
    runs: Number,
    wickets: Number,
    average: Number,
    strikeRate: Number,
    economy: Number
  },
  recentMatches: [{
    matchId: String,
    date: Date,
    opponent: String,
    runs: Number,
    wickets: Number,
    performance: String
  }]
}, {
  timestamps: true
});

playerSchema.index({ playerId: 1 });
playerSchema.index({ country: 1 });
playerSchema.index({ name: 1 });

module.exports = mongoose.model('Player', playerSchema);