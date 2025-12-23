const axios = require('axios');

/**
 * Apify LinkedIn Scraper Service
 * Scrapes LinkedIn profiles using Apify actors
 */
class ApifyService {
  constructor() {
    this.apiToken = process.env.APIFY_API_TOKEN;
    this.baseUrl = 'https://api.apify.com/v2';
    // Using a popular LinkedIn scraper actor
    this.actorId = 'apify/linkedin-profile-scraper';
  }

  /**
   * Scrape LinkedIn profiles
   * @param {string[]} urls - LinkedIn profile URLs
   * @param {Function} onProgress - Progress callback
   * @returns {Promise<Object[]>} Array of scraped lead data
   */
  async scrapeProfiles(urls, onProgress) {
    if (!this.apiToken) {
      console.warn('APIFY_API_TOKEN not set, using mock data');
      return this.getMockData(urls, onProgress);
    }

    try {
      console.log(`Starting Apify scrape for ${urls.length} profiles`);

      // Start the actor run
      const runResponse = await axios.post(
        `${this.baseUrl}/acts/${this.actorId}/runs`,
        {
          startUrls: urls.map(url => ({ url })),
          proxyConfiguration: {
            useApifyProxy: true,
          },
        },
        {
          params: { token: this.apiToken },
          headers: { 'Content-Type': 'application/json' },
        }
      );

      const runId = runResponse.data.data.id;
      console.log(`Apify run started: ${runId}`);

      // Wait for completion and get results
      const results = await this.waitForResults(runId, onProgress);
      
      // Transform Apify data to our lead format
      const leads = results.map(profile => this.transformProfile(profile));
      
      console.log(`Apify scrape completed: ${leads.length} profiles`);
      return leads;

    } catch (error) {
      console.error('Apify Error:', error.response?.data || error.message);
      
      // Fallback to mock data in development
      if (process.env.NODE_ENV === 'development') {
        console.log('Using mock data for development');
        return this.getMockData(urls, onProgress);
      }
      
      throw new Error(`Apify scraping failed: ${error.message}`);
    }
  }

  /**
   * Wait for Apify run to complete and fetch results
   */
  async waitForResults(runId, onProgress) {
    const maxWaitTime = 300000; // 5 minutes
    const pollInterval = 5000; // 5 seconds
    const startTime = Date.now();

    while (Date.now() - startTime < maxWaitTime) {
      const statusResponse = await axios.get(
        `${this.baseUrl}/actor-runs/${runId}`,
        { params: { token: this.apiToken } }
      );

      const status = statusResponse.data.data.status;
      console.log(`Apify run status: ${status}`);

      if (status === 'SUCCEEDED') {
        // Fetch dataset items
        const datasetId = statusResponse.data.data.defaultDatasetId;
        const itemsResponse = await axios.get(
          `${this.baseUrl}/datasets/${datasetId}/items`,
          { params: { token: this.apiToken } }
        );

        return itemsResponse.data;
      }

      if (status === 'FAILED' || status === 'ABORTED' || status === 'TIMED-OUT') {
        throw new Error(`Apify run ${status.toLowerCase()}`);
      }

      // Update progress
      if (onProgress) {
        const elapsed = Date.now() - startTime;
        const progress = Math.min((elapsed / maxWaitTime) * 100, 99);
        onProgress(progress);
      }

      await this.sleep(pollInterval);
    }

    throw new Error('Apify run timed out');
  }

  /**
   * Transform Apify profile data to our lead format
   */
  transformProfile(profile) {
    return {
      fullName: profile.fullName || profile.name || null,
      personTitle: profile.headline || profile.title || null,
      personEmail: this.extractEmail(profile),
      personPhone: profile.phoneNumber || null,
      personLocation: profile.location || profile.geo?.city || null,
      personLinkedinUrl: profile.url || profile.linkedinUrl || null,
      organizationName: profile.company || profile.currentCompany?.name || null,
      organizationIndustry: profile.industry || null,
      organizationNumEmployees: this.parseEmployeeCount(profile.companySize),
      organizationWebsite: profile.companyWebsite || null,
      organizationLinkedinUrl: profile.companyLinkedinUrl || null,
      // Additional data
      personAbout: profile.about || profile.summary || null,
      personSkills: profile.skills || [],
      personExperience: profile.experience || [],
      personEducation: profile.education || [],
    };
  }

  /**
   * Extract email from profile (if available)
   */
  extractEmail(profile) {
    // Apify might not always provide email
    // We'll verify emails separately with Hunter.io
    return profile.email || profile.contactInfo?.email || null;
  }

  /**
   * Parse employee count from various formats
   */
  parseEmployeeCount(sizeStr) {
    if (!sizeStr) return null;
    
    // Handle formats like "201-500", "1001-5000", "10,001+"
    const match = sizeStr.match(/(\d+)/);
    if (match) {
      return parseInt(match[1].replace(/,/g, ''));
    }
    
    return null;
  }

  /**
   * Get mock data for development/testing
   */
  async getMockData(urls, onProgress) {
    const leads = [];
    const jobTitles = ['CEO', 'CTO', 'CFO', 'COO', 'VP Sales', 'Head of HR', 'Director of Operations'];
    const industries = ['Oil & Energy', 'Technology', 'Financial Services', 'Manufacturing', 'Healthcare'];
    const companies = ['Acme Corp', 'TechStart Inc', 'Global Energy Ltd', 'Finance Pro', 'HealthCare Plus'];

    for (let i = 0; i < urls.length; i++) {
      await this.sleep(500); // Simulate API delay
      
      const firstName = `Person${i + 1}`;
      const lastName = `Lastname${i + 1}`;
      const company = companies[i % companies.length];
      
      leads.push({
        fullName: `${firstName} ${lastName}`,
        personTitle: jobTitles[i % jobTitles.length],
        personEmail: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${company.toLowerCase().replace(/\s+/g, '')}.com`,
        personPhone: `+234${Math.floor(Math.random() * 1000000000)}`,
        personLocation: ['Lagos, Nigeria', 'Abuja, Nigeria', 'Port Harcourt, Nigeria'][i % 3],
        personLinkedinUrl: urls[i],
        organizationName: company,
        organizationIndustry: industries[i % industries.length],
        organizationNumEmployees: [100, 250, 500, 1000, 2000][i % 5],
        organizationWebsite: `https://www.${company.toLowerCase().replace(/\s+/g, '')}.com`,
        organizationLinkedinUrl: `https://www.linkedin.com/company/${company.toLowerCase().replace(/\s+/g, '-')}`,
        personAbout: `Experienced ${jobTitles[i % jobTitles.length]} with a proven track record in ${industries[i % industries.length]}.`,
        personSkills: ['Leadership', 'Strategy', 'Business Development', 'Team Management'],
        personExperience: [],
        personEducation: [],
      });

      if (onProgress) {
        onProgress(((i + 1) / urls.length) * 100);
      }
    }

    return leads;
  }

  /**
   * Sleep helper
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new ApifyService();
