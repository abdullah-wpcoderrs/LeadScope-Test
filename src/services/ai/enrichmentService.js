const OpenAI = require('openai');

/**
 * AI Enrichment Service
 * Scores and tags leads using OpenAI
 */
class EnrichmentService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    this.model = process.env.OPENAI_MODEL || 'gpt-4-turbo-preview';
  }

  /**
   * Enrich leads with AI scoring and tagging
   * @param {Object[]} leads - Array of lead objects
   * @param {Function} onProgress - Progress callback
   * @returns {Promise<Object[]>} Enriched leads
   */
  async enrichLeads(leads, onProgress) {
    if (!process.env.OPENAI_API_KEY) {
      console.warn('OPENAI_API_KEY not set, using mock enrichment');
      return this.getMockEnrichment(leads, onProgress);
    }

    try {
      console.log(`Starting AI enrichment for ${leads.length} leads`);
      const enrichedLeads = [];

      for (let i = 0; i < leads.length; i++) {
        const lead = leads[i];
        
        try {
          const enriched = await this.enrichLead(lead);
          enrichedLeads.push(enriched);
        } catch (error) {
          console.error(`Error enriching lead ${i + 1}:`, error.message);
          // Add lead with basic scoring if AI fails
          enrichedLeads.push(this.getBasicEnrichment(lead));
        }

        if (onProgress) {
          onProgress(((i + 1) / leads.length) * 100);
        }

        // Rate limiting: small delay between requests
        if (i < leads.length - 1) {
          await this.sleep(500);
        }
      }

      console.log(`AI enrichment completed: ${enrichedLeads.length} leads`);
      return enrichedLeads;

    } catch (error) {
      console.error('Enrichment Error:', error.message);
      
      // Fallback to mock data in development
      if (process.env.NODE_ENV === 'development') {
        console.log('Using mock enrichment for development');
        return this.getMockEnrichment(leads, onProgress);
      }
      
      throw new Error(`AI enrichment failed: ${error.message}`);
    }
  }

  /**
   * Enrich a single lead with AI
   */
  async enrichLead(lead) {
    const prompt = this.buildEnrichmentPrompt(lead);

    const completion = await this.openai.chat.completions.create({
      model: this.model,
      messages: [
        {
          role: 'system',
          content: this.getSystemPrompt(),
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
      max_tokens: 1000,
    });

    const response = JSON.parse(completion.choices[0].message.content);

    return {
      ...lead,
      aiScore: response.ai_score || this.calculateBasicScore(lead),
      scoreBreakdown: response.score_breakdown || this.getBasicScoreBreakdown(lead),
      serviceTags: response.service_tags || [],
      summary: response.summary || this.generateBasicSummary(lead),
      companyIntelligence: response.company_intelligence || null,
      dataCompleteness: this.calculateDataCompleteness(lead),
      source: 'Apollo via Apify',
      enrichedAt: new Date(),
    };
  }

  /**
   * Build enrichment prompt for OpenAI
   */
  buildEnrichmentPrompt(lead) {
    return `Analyze this lead and provide AI scoring and service recommendations:

**Lead Information:**
- Name: ${lead.fullName || 'Unknown'}
- Title: ${lead.personTitle || 'Unknown'}
- Email: ${lead.personEmail || 'Not provided'}
- Email Verified: ${lead.emailVerified ? 'Yes' : 'No'}
- Hunter Score: ${lead.hunterScore || 'N/A'}
- Location: ${lead.personLocation || 'Unknown'}
- Company: ${lead.organizationName || 'Unknown'}
- Industry: ${lead.organizationIndustry || 'Unknown'}
- Company Size: ${lead.organizationNumEmployees || 'Unknown'} employees
- About: ${lead.personAbout || 'Not provided'}

**Instructions:**
1. Calculate AI score (0-100) based on:
   - Authority Score (0-35): Decision-making power
   - Company Fit (0-25): Company size and potential
   - Industry Alignment (0-15): Industry relevance
   - Contact Quality (0-15): Email verification status
   - Geographic Priority (0-10): Location relevance

2. Recommend up to 3 service tags from:
   - Payroll Outsourcing
   - Learning & Development
   - Talent Acquisition & People Outsourcing
   - Employer of Record (EoR)
   - Executive Search
   - HR Advisory & Transformation
   - Employee Engagement & Events

3. Provide a brief summary (1-2 sentences)
4. Add company intelligence insights if available

Return JSON format:
{
  "ai_score": 85,
  "score_breakdown": {
    "authority_score": 30,
    "company_fit": 20,
    "industry_alignment": 15,
    "contact_quality": 12,
    "geographic_priority": 8
  },
  "service_tags": ["Payroll Outsourcing", "Learning & Development"],
  "summary": "Brief summary here",
  "company_intelligence": "Insights here or null"
}`;
  }

  /**
   * Get system prompt for AI enrichment
   */
  getSystemPrompt() {
    return `You are an AI Lead Intelligence Agent for Workforce Group, a premium HR services provider. 
Your role is to score leads and recommend relevant services based on their profile.

Focus on:
- Decision-making authority
- Company size and growth potential
- Industry alignment with HR services
- Contact quality and reachability
- Geographic relevance (Nigeria, Ghana, Kenya, South Africa priority)

Be concise and data-driven in your analysis.`;
  }

  /**
   * Calculate basic score without AI
   */
  calculateBasicScore(lead) {
    let score = 0;

    // Authority score (0-35)
    const title = (lead.personTitle || '').toLowerCase();
    if (title.includes('ceo') || title.includes('chief executive')) score += 35;
    else if (title.includes('cto') || title.includes('cfo') || title.includes('coo')) score += 30;
    else if (title.includes('director') || title.includes('head of')) score += 25;
    else if (title.includes('manager')) score += 15;
    else score += 10;

    // Company fit (0-25)
    const employees = lead.organizationNumEmployees || 0;
    if (employees >= 500) score += 25;
    else if (employees >= 200) score += 20;
    else if (employees >= 100) score += 15;
    else if (employees >= 50) score += 10;
    else score += 5;

    // Industry alignment (0-15)
    const industry = (lead.organizationIndustry || '').toLowerCase();
    if (industry.includes('financial') || industry.includes('oil') || industry.includes('technology')) {
      score += 15;
    } else if (industry.includes('manufacturing') || industry.includes('healthcare')) {
      score += 10;
    } else {
      score += 5;
    }

    // Contact quality (0-15)
    if (lead.emailVerified && lead.hunterScore >= 90) score += 15;
    else if (lead.emailVerified && lead.hunterScore >= 70) score += 12;
    else if (lead.emailVerified) score += 8;
    else if (lead.personEmail) score += 5;

    // Geographic priority (0-10)
    const location = (lead.personLocation || '').toLowerCase();
    if (location.includes('nigeria')) score += 10;
    else if (location.includes('ghana') || location.includes('kenya') || location.includes('south africa')) {
      score += 6;
    } else if (location.includes('africa')) {
      score += 3;
    } else {
      score += 1;
    }

    return Math.min(score, 100);
  }

  /**
   * Get basic score breakdown
   */
  getBasicScoreBreakdown(lead) {
    const title = (lead.personTitle || '').toLowerCase();
    const employees = lead.organizationNumEmployees || 0;
    const industry = (lead.organizationIndustry || '').toLowerCase();
    const location = (lead.personLocation || '').toLowerCase();

    return {
      authorityScore: title.includes('ceo') ? 35 : title.includes('director') ? 25 : 15,
      companyFit: employees >= 500 ? 25 : employees >= 200 ? 20 : 10,
      industryAlignment: industry.includes('financial') || industry.includes('oil') ? 15 : 10,
      contactQuality: lead.emailVerified ? 12 : 5,
      geographicPriority: location.includes('nigeria') ? 10 : 6,
    };
  }

  /**
   * Generate basic summary
   */
  generateBasicSummary(lead) {
    const title = lead.personTitle || 'Professional';
    const company = lead.organizationName || 'their organization';
    const industry = lead.organizationIndustry || 'their industry';
    
    return `${title} at ${company} with experience in ${industry}.`;
  }

  /**
   * Get basic enrichment without AI
   */
  getBasicEnrichment(lead) {
    return {
      ...lead,
      aiScore: this.calculateBasicScore(lead),
      scoreBreakdown: this.getBasicScoreBreakdown(lead),
      serviceTags: this.getBasicServiceTags(lead),
      summary: this.generateBasicSummary(lead),
      companyIntelligence: null,
      dataCompleteness: this.calculateDataCompleteness(lead),
      source: 'Apollo via Apify',
      enrichedAt: new Date(),
    };
  }

  /**
   * Get basic service tags based on title
   */
  getBasicServiceTags(lead) {
    const title = (lead.personTitle || '').toLowerCase();
    const tags = [];

    if (title.includes('hr') || title.includes('people')) {
      tags.push('Talent Acquisition & People Outsourcing');
    }
    if (title.includes('ceo') || title.includes('executive')) {
      tags.push('Executive Search');
    }
    if (title.includes('finance') || title.includes('cfo')) {
      tags.push('Payroll Outsourcing');
    }
    if (title.includes('learning') || title.includes('training')) {
      tags.push('Learning & Development');
    }

    return tags.slice(0, 3);
  }

  /**
   * Calculate data completeness percentage
   */
  calculateDataCompleteness(lead) {
    const fields = [
      'fullName',
      'personTitle',
      'personEmail',
      'personLocation',
      'organizationName',
      'organizationIndustry',
      'organizationNumEmployees',
    ];

    const completed = fields.filter(field => lead[field]).length;
    return Math.round((completed / fields.length) * 100);
  }

  /**
   * Get mock enrichment data for development/testing
   */
  async getMockEnrichment(leads, onProgress) {
    const enrichedLeads = [];

    for (let i = 0; i < leads.length; i++) {
      await this.sleep(400);

      enrichedLeads.push(this.getBasicEnrichment(leads[i]));

      if (onProgress) {
        onProgress(((i + 1) / leads.length) * 100);
      }
    }

    return enrichedLeads;
  }

  /**
   * Sleep helper
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new EnrichmentService();
