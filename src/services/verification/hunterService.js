const axios = require('axios');

/**
 * Hunter.io Email Verification Service
 * Verifies email addresses and provides deliverability scores
 */
class HunterService {
  constructor() {
    this.apiKey = process.env.HUNTER_API_KEY;
    this.baseUrl = 'https://api.hunter.io/v2';
    this.batchSize = 10; // Process 10 emails at a time
    this.batchDelay = 10000; // 10 seconds between batches
  }

  /**
   * Verify multiple email addresses
   * @param {Object[]} leads - Array of lead objects with email
   * @param {Function} onProgress - Progress callback
   * @returns {Promise<Object[]>} Leads with verification data
   */
  async verifyEmails(leads, onProgress) {
    if (!this.apiKey) {
      console.warn('HUNTER_API_KEY not set, using mock verification');
      return this.getMockVerification(leads, onProgress);
    }

    try {
      console.log(`Starting email verification for ${leads.length} leads`);
      const verifiedLeads = [];
      const batches = this.createBatches(leads, this.batchSize);

      for (let i = 0; i < batches.length; i++) {
        const batch = batches[i];
        console.log(`Processing batch ${i + 1}/${batches.length}`);

        // Verify batch in parallel
        const batchResults = await Promise.all(
          batch.map(lead => this.verifyEmail(lead))
        );

        verifiedLeads.push(...batchResults);

        // Update progress
        if (onProgress) {
          const progress = ((i + 1) / batches.length) * 100;
          onProgress(progress);
        }

        // Rate limiting: wait between batches
        if (i < batches.length - 1) {
          await this.sleep(this.batchDelay);
        }
      }

      console.log(`Email verification completed: ${verifiedLeads.length} leads`);
      return verifiedLeads;

    } catch (error) {
      console.error('Hunter.io Error:', error.response?.data || error.message);
      
      // Fallback to mock data in development
      if (process.env.NODE_ENV === 'development') {
        console.log('Using mock verification for development');
        return this.getMockVerification(leads, onProgress);
      }
      
      throw new Error(`Email verification failed: ${error.message}`);
    }
  }

  /**
   * Verify a single email address
   */
  async verifyEmail(lead) {
    if (!lead.personEmail) {
      return {
        ...lead,
        emailVerified: false,
        emailStatus: 'no_email',
        hunterScore: null,
      };
    }

    try {
      const response = await axios.get(`${this.baseUrl}/email-verifier`, {
        params: {
          email: lead.personEmail,
          api_key: this.apiKey,
        },
        timeout: 30000, // 30 second timeout
      });

      const data = response.data.data;

      return {
        ...lead,
        emailVerified: this.isEmailVerified(data.status, data.result),
        emailStatus: this.normalizeStatus(data.status),
        hunterScore: data.score,
        hunterResult: data.result,
        hunterRegexp: data.regexp,
        hunterGibberish: data.gibberish,
        hunterDisposable: data.disposable,
        hunterWebmail: data.webmail,
        hunterMxRecords: data.mx_records,
        hunterSmtpServer: data.smtp_server,
        hunterSmtpCheck: data.smtp_check,
        hunterAcceptAll: data.accept_all,
        hunterBlock: data.block,
      };

    } catch (error) {
      console.error(`Error verifying ${lead.personEmail}:`, error.message);
      
      // Return lead with error status
      return {
        ...lead,
        emailVerified: false,
        emailStatus: 'error',
        hunterScore: null,
        verificationError: error.message,
      };
    }
  }

  /**
   * Determine if email is verified based on Hunter.io response
   */
  isEmailVerified(status, result) {
    // Valid statuses
    if (status === 'valid') return true;
    
    // Accept-all can be considered valid (risky but deliverable)
    if (status === 'accept_all' && result === 'risky') return true;
    
    // Deliverable result
    if (result === 'deliverable') return true;
    
    return false;
  }

  /**
   * Normalize Hunter.io status to our format
   */
  normalizeStatus(status) {
    const statusMap = {
      'valid': 'valid',
      'invalid': 'invalid',
      'accept_all': 'accept_all_valid',
      'webmail': 'valid',
      'disposable': 'invalid',
      'unknown': 'unknown',
    };

    return statusMap[status] || 'unknown';
  }

  /**
   * Create batches from array
   */
  createBatches(array, batchSize) {
    const batches = [];
    for (let i = 0; i < array.length; i += batchSize) {
      batches.push(array.slice(i, i + batchSize));
    }
    return batches;
  }

  /**
   * Get mock verification data for development/testing
   */
  async getMockVerification(leads, onProgress) {
    const verifiedLeads = [];

    for (let i = 0; i < leads.length; i++) {
      await this.sleep(300); // Simulate API delay

      const hasEmail = !!leads[i].personEmail;
      const isValid = hasEmail && Math.random() > 0.2; // 80% valid rate

      verifiedLeads.push({
        ...leads[i],
        emailVerified: isValid,
        emailStatus: hasEmail ? (isValid ? 'valid' : 'invalid') : 'no_email',
        hunterScore: hasEmail ? Math.floor(Math.random() * 40) + 60 : null,
        hunterResult: isValid ? 'deliverable' : 'undeliverable',
        hunterMxRecords: isValid,
        hunterSmtpCheck: isValid,
        hunterAcceptAll: false,
      });

      if (onProgress) {
        onProgress(((i + 1) / leads.length) * 100);
      }
    }

    return verifiedLeads;
  }

  /**
   * Sleep helper
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new HunterService();
