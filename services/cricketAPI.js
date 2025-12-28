const axios = require('axios');

class CricketAPIService {
  constructor() {
    this.baseURL = process.env.CRICAPI_BASE_URL || 'https://api.cricapi.com/v1';
    this.apiKey = process.env.CRICAPI_KEY;
    this.cache = new Map();
    this.cacheTTL = parseInt(process.env.CACHE_TTL) || 300000; // 5 minutes
  }

  async makeRequest(endpoint, params = {}) {
    try {
      const cacheKey = `${endpoint}_${JSON.stringify(params)}`;
      const cached = this.cache.get(cacheKey);
      
      if (cached && Date.now() - cached.timestamp < this.cacheTTL) {
        return cached.data;
      }

      const response = await axios.get(`${this.baseURL}${endpoint}`, {
        params: {
          apikey: this.apiKey,
          ...params
        },
        timeout: 10000
      });

      if (response.data.status === 'success') {
        this.cache.set(cacheKey, {
          data: response.data,
          timestamp: Date.now()
        });
        return response.data;
      } else {
        throw new Error(response.data.reason || 'API request failed');
      }
    } catch (error) {
      console.error(`Cricket API Error for ${endpoint}:`, error.message);
      throw new Error(`Failed to fetch data: ${error.message}`);
    }
  }

  async getCurrentMatches() {
    return this.makeRequest('/matches', { offset: 0 });
  }

  async getMatchInfo(matchId) {
    return this.makeRequest('/match_info', { id: matchId });
  }

  async getSeries() {
    return this.makeRequest('/series', { offset: 0 });
  }

  async getSeriesInfo(seriesId) {
    return this.makeRequest('/series_info', { id: seriesId });
  }

  async getTeams() {
    // CricAPI doesn't have a direct teams endpoint, so we'll return a mock response
    return {
      status: 'success',
      data: [
        { id: 'ind', name: 'India', code: 'IND', country: 'India' },
        { id: 'aus', name: 'Australia', code: 'AUS', country: 'Australia' },
        { id: 'eng', name: 'England', code: 'ENG', country: 'England' },
        { id: 'pak', name: 'Pakistan', code: 'PAK', country: 'Pakistan' },
        { id: 'sa', name: 'South Africa', code: 'SA', country: 'South Africa' },
        { id: 'nz', name: 'New Zealand', code: 'NZ', country: 'New Zealand' },
        { id: 'wi', name: 'West Indies', code: 'WI', country: 'West Indies' },
        { id: 'sl', name: 'Sri Lanka', code: 'SL', country: 'Sri Lanka' },
        { id: 'ban', name: 'Bangladesh', code: 'BAN', country: 'Bangladesh' },
        { id: 'afg', name: 'Afghanistan', code: 'AFG', country: 'Afghanistan' }
      ]
    };
  }

  async getTeamInfo(teamId) {
    const teams = await this.getTeams();
    const team = teams.data.find(t => t.id === teamId);
    return {
      status: 'success',
      data: team || null
    };
  }

  async getPlayerInfo(playerId) {
    return this.makeRequest('/player_info', { id: playerId });
  }

  clearCache() {
    this.cache.clear();
  }
}

module.exports = new CricketAPIService();