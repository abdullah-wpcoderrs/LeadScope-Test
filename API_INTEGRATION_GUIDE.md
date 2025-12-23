# 🔌 API Integration Guide

Complete guide to integrating real APIs with SCope.

---

## 📋 Overview

SCope now uses **real API integrations** instead of mock functions. The worker automatically detects which APIs are configured and falls back to mock data for development.

### Services Integrated

1. **Google Custom Search** - Find LinkedIn profiles
2. **Apify** - Scrape LinkedIn data
3. **Hunter.io** - Verify email addresses
4. **OpenAI GPT-4** - AI enrichment and scoring

---

## 🔑 API Keys Required

### 1. Google Custom Search API

**Purpose**: Search for LinkedIn profiles based on criteria

**Get API Key**:
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable "Custom Search API"
4. Create credentials → API Key
5. Create a Custom Search Engine at [CSE Control Panel](https://programmablesearchengine.google.com/)
6. Configure to search "linkedin.com/in/*"

**Environment Variables**:
```env
GOOGLE_API_KEY=your_google_api_key
GOOGLE_CSE_ID=your_custom_search_engine_id
```

**Pricing**:
- Free: 100 queries/day
- Paid: $5 per 1,000 queries

**Fallback**: Returns sample LinkedIn URLs if not configured

---

### 2. Apify API

**Purpose**: Scrape LinkedIn profile data

**Get API Token**:
1. Sign up at [Apify.com](https://apify.com/)
2. Go to Settings → Integrations
3. Copy your API token

**Environment Variables**:
```env
APIFY_API_TOKEN=apify_api_xxxxxxxxxx
```

**Actor Used**: `apify/linkedin-profile-scraper`

**Pricing**:
- Free: $5 credit/month
- Paid: Pay as you go (~$0.50-2 per 100 profiles)

**Fallback**: Returns mock profile data if not configured

**Alternative Actors**:
- `apify/linkedin-scraper` - More features
- `apify/linkedin-profile-scraper-no-cookies` - No login required

---

### 3. Hunter.io API

**Purpose**: Verify email addresses and check deliverability

**Get API Key**:
1. Sign up at [Hunter.io](https://hunter.io/)
2. Go to API → API Keys
3. Copy your API key

**Environment Variables**:
```env
HUNTER_API_KEY=your_hunter_api_key
```

**Pricing**:
- Free: 25 searches/month
- Starter: $49/month (500 searches)
- Growth: $99/month (2,500 searches)
- Pro: $199/month (10,000 searches)

**Fallback**: Returns mock verification (80% valid rate) if not configured

**Rate Limits**:
- Free: 10 requests/minute
- Paid: 300 requests/minute

---

### 4. OpenAI API

**Purpose**: AI-powered lead scoring and service recommendations

**Get API Key**:
1. Sign up at [OpenAI Platform](https://platform.openai.com/)
2. Go to API Keys
3. Create new secret key

**Environment Variables**:
```env
OPENAI_API_KEY=sk-xxxxxxxxxx
OPENAI_MODEL=gpt-4-turbo-preview
```

**Pricing** (GPT-4 Turbo):
- Input: $10 per 1M tokens
- Output: $30 per 1M tokens
- ~$0.02-0.05 per lead enrichment

**Fallback**: Uses rule-based scoring if not configured

**Alternative Models**:
- `gpt-3.5-turbo` - Cheaper, faster, less accurate
- `gpt-4` - More expensive, slower, more accurate
- `gpt-4-turbo-preview` - Recommended balance

---

## 🚀 Setup Instructions

### Step 1: Add API Keys to .env

```bash
# Copy example file
cp .env.example .env

# Edit .env and add your keys
nano .env
```

```env
# Google Custom Search
GOOGLE_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
GOOGLE_CSE_ID=0123456789abcdef:xxxxxxxxxx

# Apify
APIFY_API_TOKEN=apify_api_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

# Hunter.io
HUNTER_API_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# OpenAI
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
OPENAI_MODEL=gpt-4-turbo-preview
```

### Step 2: Test Locally

```bash
# Start worker
npm run worker

# Check console output for service status:
# ✓ = Configured and ready
# ✗ = Not configured, using fallback
```

### Step 3: Deploy to Railway

```bash
# Add environment variables in Railway dashboard
railway variables set GOOGLE_API_KEY=your_key
railway variables set GOOGLE_CSE_ID=your_cse_id
railway variables set APIFY_API_TOKEN=your_token
railway variables set HUNTER_API_KEY=your_key
railway variables set OPENAI_API_KEY=your_key

# Deploy
railway up
```

---

## 🔧 Service Configuration

### Google Custom Search Service

**File**: `src/services/scraping/googleSearchService.js`

**Features**:
- Searches LinkedIn profiles
- Builds optimized queries
- Handles pagination (up to 100 results)
- Rate limiting between requests
- Fallback to sample URLs

**Customization**:
```javascript
// Adjust max results
const maxResults = 50; // Default: 100

// Adjust rate limiting
await this.sleep(2000); // Default: 1000ms
```

---

### Apify Service

**File**: `src/services/scraping/apifyService.js`

**Features**:
- Scrapes LinkedIn profiles
- Waits for completion (max 5 minutes)
- Progress updates
- Data transformation
- Fallback to mock data

**Customization**:
```javascript
// Change actor
this.actorId = 'apify/linkedin-scraper'; // Different actor

// Adjust timeout
const maxWaitTime = 600000; // 10 minutes

// Change proxy settings
proxyConfiguration: {
  useApifyProxy: true,
  apifyProxyGroups: ['RESIDENTIAL'], // Use residential proxies
}
```

---

### Hunter.io Service

**File**: `src/services/verification/hunterService.js`

**Features**:
- Batch email verification
- Rate limiting (10 emails per batch)
- Detailed verification data
- Status normalization
- Fallback to mock verification

**Customization**:
```javascript
// Adjust batch size
this.batchSize = 5; // Default: 10

// Adjust delay between batches
this.batchDelay = 15000; // Default: 10000ms (10s)

// Change timeout
timeout: 60000 // Default: 30000ms (30s)
```

---

### OpenAI Enrichment Service

**File**: `src/services/ai/enrichmentService.js`

**Features**:
- AI-powered lead scoring
- Service tag recommendations
- Company intelligence insights
- Rule-based fallback
- Progress updates

**Customization**:
```javascript
// Change model
this.model = 'gpt-3.5-turbo'; // Cheaper option

// Adjust temperature
temperature: 0.5, // Default: 0.7 (more deterministic)

// Change max tokens
max_tokens: 500, // Default: 1000 (shorter responses)

// Adjust rate limiting
await this.sleep(1000); // Default: 500ms
```

---

## 💰 Cost Optimization

### Reduce API Costs

#### 1. Google Custom Search
```javascript
// Limit results per search
const maxResults = 50; // Instead of 100

// Cache search results
const cacheKey = `search:${query}`;
const cached = await redis.get(cacheKey);
if (cached) return JSON.parse(cached);
```

#### 2. Apify
```javascript
// Use cheaper actors
this.actorId = 'apify/linkedin-profile-scraper-no-cookies';

// Limit concurrent runs
const maxConcurrentRuns = 1;

// Use shorter timeout
const maxWaitTime = 180000; // 3 minutes
```

#### 3. Hunter.io
```javascript
// Increase batch size (if on paid plan)
this.batchSize = 25;

// Skip verification for certain domains
if (email.endsWith('@gmail.com')) {
  return { ...lead, emailVerified: false, emailStatus: 'webmail' };
}

// Cache verification results
const cacheKey = `email:${email}`;
```

#### 4. OpenAI
```javascript
// Use GPT-3.5 instead of GPT-4
this.model = 'gpt-3.5-turbo';

// Batch multiple leads in one request
const prompt = leads.map(l => `Lead ${i}: ...`).join('\n\n');

// Use rule-based scoring for low-priority leads
if (lead.aiScore < 50) {
  return this.getBasicEnrichment(lead);
}
```

---

## 🧪 Testing APIs

### Test Individual Services

```javascript
// Test Google Search
const googleSearchService = require('./src/services/scraping/googleSearchService');
const urls = await googleSearchService.search({
  serviceKeywords: ['CEO'],
  targetIndustries: ['Technology'],
  targetLocations: ['Nigeria'],
});
console.log('Found URLs:', urls);

// Test Apify
const apifyService = require('./src/services/scraping/apifyService');
const leads = await apifyService.scrapeProfiles(urls, (progress) => {
  console.log(`Progress: ${progress}%`);
});
console.log('Scraped leads:', leads);

// Test Hunter.io
const hunterService = require('./src/services/verification/hunterService');
const verified = await hunterService.verifyEmails(leads, (progress) => {
  console.log(`Progress: ${progress}%`);
});
console.log('Verified leads:', verified);

// Test OpenAI
const enrichmentService = require('./src/services/ai/enrichmentService');
const enriched = await enrichmentService.enrichLeads(verified, (progress) => {
  console.log(`Progress: ${progress}%`);
});
console.log('Enriched leads:', enriched);
```

---

## 🐛 Troubleshooting

### Google Custom Search Issues

**Error**: "API key not valid"
- Check API key is correct
- Ensure Custom Search API is enabled
- Verify billing is set up

**Error**: "Quota exceeded"
- Free tier: 100 queries/day
- Upgrade to paid tier
- Implement caching

**No results found**
- Check CSE is configured for linkedin.com
- Verify search query is not too restrictive
- Try broader search terms

---

### Apify Issues

**Error**: "Actor not found"
- Check actor ID is correct
- Verify actor is public or you have access
- Try alternative actor

**Error**: "Run timed out"
- Increase `maxWaitTime`
- Check Apify account has credits
- Reduce number of URLs

**Error**: "Proxy error"
- Enable residential proxies (paid)
- Reduce concurrent requests
- Contact Apify support

---

### Hunter.io Issues

**Error**: "Invalid API key"
- Check API key is correct
- Verify account is active
- Regenerate API key

**Error**: "Rate limit exceeded"
- Reduce batch size
- Increase delay between batches
- Upgrade to paid plan

**Error**: "Email not found"
- Normal for some emails
- Check email format is valid
- Try alternative verification service

---

### OpenAI Issues

**Error**: "Invalid API key"
- Check API key starts with "sk-"
- Verify key is active
- Regenerate if needed

**Error**: "Rate limit exceeded"
- Add delays between requests
- Reduce concurrent enrichments
- Upgrade to higher tier

**Error**: "Model not found"
- Check model name is correct
- Verify you have access to model
- Use alternative model

---

## 📊 Monitoring API Usage

### Track API Calls

```javascript
// Add to each service
let apiCallCount = 0;
let apiCostEstimate = 0;

async function trackApiCall(service, cost) {
  apiCallCount++;
  apiCostEstimate += cost;
  console.log(`${service}: ${apiCallCount} calls, $${apiCostEstimate.toFixed(2)} estimated`);
}
```

### Set Up Alerts

```javascript
// Alert on high costs
if (apiCostEstimate > 10) {
  console.warn('⚠️ API costs exceeding $10!');
  // Send notification
}

// Alert on rate limits
if (rateLimitHit) {
  console.warn('⚠️ Rate limit hit for', service);
  // Implement backoff
}
```

---

## 🎯 Best Practices

### 1. Always Use Fallbacks
- Services gracefully degrade if APIs unavailable
- Development works without API keys
- Production has better data quality

### 2. Implement Caching
- Cache Google search results (24 hours)
- Cache email verifications (7 days)
- Cache AI enrichments (30 days)

### 3. Rate Limiting
- Respect API rate limits
- Implement exponential backoff
- Use batch processing

### 4. Error Handling
- Log all API errors
- Retry failed requests (3 attempts)
- Notify on critical failures

### 5. Cost Management
- Monitor API usage daily
- Set budget alerts
- Optimize queries

---

## ✅ Verification Checklist

- [ ] All API keys added to `.env`
- [ ] Services tested individually
- [ ] Worker shows ✓ for all services
- [ ] End-to-end test completed
- [ ] Costs monitored
- [ ] Rate limits configured
- [ ] Error handling tested
- [ ] Fallbacks working
- [ ] Production keys different from dev
- [ ] API keys secured in Railway

---

## 📞 Support

### API Provider Support
- **Google**: [Cloud Support](https://cloud.google.com/support)
- **Apify**: [Support Portal](https://apify.com/support)
- **Hunter.io**: [Help Center](https://hunter.io/help)
- **OpenAI**: [Help Center](https://help.openai.com/)

### SCope Issues
- Check service logs
- Review error messages
- Test with mock data first
- Open GitHub issue

---

**All services are now integrated and ready to use!** 🎉

Start the worker and watch the console for service status.
