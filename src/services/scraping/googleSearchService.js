const axios = require('axios');

/**
 * Google Custom Search Service
 * Searches for LinkedIn profiles based on query parameters
 */
class GoogleSearchService {
  constructor() {
    this.apiKey = process.env.GOOGLE_API_KEY;
    this.cseId = process.env.GOOGLE_CSE_ID;
    this.baseUrl = 'https://www.googleapis.com/customsearch/v1';
  }

  /**
   * Search for LinkedIn profiles
   * @param {Object} fields - Search parameters
   * @returns {Promise<string[]>} Array of LinkedIn URLs
   */
  async search(fields) {
    const { serviceKeywords, targetIndustries, targetLocations } = fields;

    // Build search query
    const query = this.buildSearchQuery(serviceKeywords, targetIndustries, targetLocations);
    
    console.log('Google Search Query:', query);

    try {
      const linkedinUrls = [];
      const maxResults = 100; // Google CSE max is 100 per day on free tier
      const resultsPerPage = 10;
      const pages = Math.min(Math.ceil(maxResults / resultsPerPage), 10);

      for (let page = 0; page < pages; page++) {
        const startIndex = page * resultsPerPage + 1;
        
        const response = await axios.get(this.baseUrl, {
          params: {
            key: this.apiKey,
            cx: this.cseId,
            q: query,
            start: startIndex,
            num: resultsPerPage,
          },
        });

        if (response.data.items) {
          const urls = response.data.items
            .map(item => item.link)
            .filter(url => this.isLinkedInProfileUrl(url));
          
          linkedinUrls.push(...urls);
        }

        // Respect rate limits
        if (page < pages - 1) {
          await this.sleep(1000);
        }
      }

      console.log(`Found ${linkedinUrls.length} LinkedIn URLs`);
      return linkedinUrls;

    } catch (error) {
      console.error('Google Search Error:', error.response?.data || error.message);
      
      // Fallback: Return sample URLs for testing
      if (process.env.NODE_ENV === 'development') {
        console.log('Using fallback LinkedIn URLs for development');
        return this.getFallbackUrls(10);
      }
      
      throw new Error(`Google Search failed: ${error.message}`);
    }
  }

  /**
   * Build search query from parameters
   */
  buildSearchQuery(keywords, industries, locations) {
    const parts = [];

    // Add site restriction
    parts.push('site:linkedin.com/in/');

    // Add job titles
    if (keywords && keywords.length > 0) {
      parts.push(keywords.map(k => `"${k}"`).join(' OR '));
    }

    // Add industries
    if (industries && industries.length > 0) {
      parts.push(industries.map(i => `"${i}"`).join(' OR '));
    }

    // Add locations
    if (locations && locations.length > 0) {
      parts.push(locations.map(l => `"${l}"`).join(' OR '));
    }

    return parts.join(' ');
  }

  /**
   * Check if URL is a LinkedIn profile
   */
  isLinkedInProfileUrl(url) {
    return url && url.includes('linkedin.com/in/') && !url.includes('/posts/');
  }

  /**
   * Get fallback URLs for development/testing
   */
  getFallbackUrls(count) {
    const urls = [];
    for (let i = 0; i < count; i++) {
      urls.push(`https://www.linkedin.com/in/sample-profile-${i + 1}`);
    }
    return urls;
  }

  /**
   * Sleep helper
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new GoogleSearchService();
