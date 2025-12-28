const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  matchId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  matchType: {
    type: String,
    enum: ['Test', 'ODI', 'T20', 'T10'],
    required: true
  },
  status: {
    type: String,
    required: true
  },
  venue: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  dateTimeGMT: {
    type: Date,
    required: true
  },
  teams: [{
    type: String,
    required: true
  }],
  teamInfo: [{
    name: String,
    shortname: String,
    img: String
  }],
  score: [{
    r: Number,
    w: Number,
    o: Number,
    inning: String
  }],
  series_id: {
    type: String,
    required: true
  },
  fantasyEnabled: {
    type: Boolean,
    default: false
  },
  bbbEnabled: {
    type: Boolean,
    default: false
  },
  hasSquad: {
    type: Boolean,
    default: false
  },
  matchStarted: {
    type: Boolean,
    default: false
  },
  matchEnded: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

matchSchema.index({ matchId: 1 });
matchSchema.index({ status: 1 });
matchSchema.index({ date: 1 });
matchSchema.index({ series_id: 1 });

module.exports = mongoose.model('Match', matchSchema);