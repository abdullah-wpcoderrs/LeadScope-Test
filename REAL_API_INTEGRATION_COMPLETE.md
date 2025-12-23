# ✅ Real API Integration Complete!

## 🎉 What Changed

The worker now uses **real API integrations** instead of mock functions!

---

## 📦 New Service Files Created

### 1. Google Custom Search Service
**File**: `src/services/scraping/googleSearchService.js`
- Searches LinkedIn profiles via Google Custom Search API
- Handles pagination and rate limiting
- Falls back to sample URLs if not configured

### 2. Apify LinkedIn Scraper Service
**File**: `src/services/scraping/apifyService.js`
- Scrapes LinkedIn profiles using Apify actors
- Waits for completion with progress updates
- Transforms data to our lead format
- Falls back to mock data if not configured

### 3. Hunter.io Email Verification Service
**File**: `src/services/verification/hunterService.js`
- Verifies email deliverability
- Batch processing with rate limiting
- Detailed verification status
- Falls back to mock verification if not configured

### 4. OpenAI Enrichment Service
**File**: `src/services/ai/enrichmentService.js`
- AI-powered lead scoring (0-100)
- Service tag recommendations
- Company intelligence insights
- Falls back to rule-based scoring if not configured

### 5. Updated Worker
**File**: `src/worker/index.js`
- Imports and uses real services
- Shows service status on startup
- Handles errors gracefully
- Maintains progress updates

---

## 🔑 API Keys Needed

Add these to your `.env` file:

```env
# Google Custom Search
GOOGLE_API_KEY=your_google_api_key
GOOGLE_CSE_ID=your_custom_search_engine_id

# Apify
APIFY_API_TOKEN=apify_api_xxxxxxxxxx

# Hunter.io
HUNTER_API_KEY=your_hunter_api_key

# OpenAI
OPENAI_API_KEY=sk-xxxxxxxxxx
OPENAI_MODEL=gpt-4-turbo-preview
```

---

## 🚀 How to Use

### Option 1: With Real APIs (Production)

1. **Get API Keys** (see API_INTEGRATION_GUIDE.md)
2. **Add to .env**:
```bash
cp .env.example .env
# Edit .env with your keys
```

3. **Start Worker**:
```bash
npm run worker
```

4. **Check Console**:
```
Worker started and listening for jobs...
Services configured:
- Google Custom Search: ✓
- Apify: ✓
- Hunter.io: ✓
- OpenAI: ✓
```

### Option 2: Without APIs (Development)

1. **Leave API keys empty** in `.env`
2. **Start Worker**:
```bash
npm run worker
```

3. **Check Console**:
```
Worker started and listening for jobs...
Services configured:
- Google Custom Search: ✗ (using fallback)
- Apify: ✗ (using mock data)
- Hunter.io: ✗ (using mock verification)
- OpenAI: ✗ (using basic scoring)
```

4. **Worker still works!** Uses mock data for testing

---

## 🎯 Service Behavior

### With API Keys ✓
- **Google Search**: Real LinkedIn profile URLs
- **Apify**: Real profile data from LinkedIn
- **Hunter.io**: Real email verification
- **OpenAI**: AI-powered scoring and insights

### Without API Keys ✗
- **Google Search**: Sample LinkedIn URLs
- **Apify**: Mock profile data (realistic)
- **Hunter.io**: Mock verification (80% valid)
- **OpenAI**: Rule-based scoring

---

## 💰 Cost Estimate

### Per 1000 Leads

**With All APIs**:
- Google Search: $5-10
- Apify: $5-15
- Hunter.io: $10-20
- OpenAI: $2-5
- **Total**: ~$22-50

**Free Tier Limits**:
- Google: 100 searches/day
- Apify: $5 credit/month
- Hunter.io: 25 verifications/month
- OpenAI: Pay as you go

---

## 🧪 Testing

### Test Without APIs
```bash
# Just start the worker
npm run worker

# Start a search in the app
# Worker will use mock data
```

### Test With APIs
```bash
# Add API keys to .env
# Start worker
npm run worker

# Start a search in the app
# Worker will use real APIs
```

### Test Individual Services
```javascript
// Test in Node.js
const googleSearchService = require('./src/services/scraping/googleSearchService');

const urls = await googleSearchService.search({
  serviceKeywords: ['CEO'],
  targetIndustries: ['Technology'],
  targetLocations: ['Nigeria'],
});

console.log('Found URLs:', urls);
```

---

## 🔧 Customization

### Adjust Rate Limits

**Google Search**:
```javascript
// src/services/scraping/googleSearchService.js
await this.sleep(2000); // Increase delay
```

**Apify**:
```javascript
// src/services/scraping/apifyService.js
const maxWaitTime = 600000; // 10 minutes
```

**Hunter.io**:
```javascript
// src/services/verification/hunterService.js
this.batchSize = 5; // Smaller batches
this.batchDelay = 15000; // Longer delay
```

**OpenAI**:
```javascript
// src/services/ai/enrichmentService.js
this.model = 'gpt-3.5-turbo'; // Cheaper model
```

---

## 🐛 Troubleshooting

### Service Shows ✗ But I Added API Key

1. **Check .env file**:
```bash
cat .env | grep API_KEY
```

2. **Restart worker**:
```bash
# Stop worker (Ctrl+C)
npm run worker
```

3. **Check for typos**:
```env
# Wrong
OPENAI_API_KEY =sk-xxx  # Space before =

# Correct
OPENAI_API_KEY=sk-xxx
```

### API Errors

**"Invalid API key"**:
- Verify key is correct
- Check for extra spaces
- Regenerate key if needed

**"Rate limit exceeded"**:
- Reduce batch sizes
- Increase delays
- Upgrade API plan

**"Quota exceeded"**:
- Check daily limits
- Upgrade to paid tier
- Implement caching

---

## 📊 Monitoring

### Check Service Status

Worker logs show:
```
Step 1: Starting Google Custom Search...
Found 10 LinkedIn URLs

Step 2: Starting Apify scraping...
Scraped 10 profiles

Step 3: Starting email verification...
Verified 10 emails

Step 4: Starting AI enrichment...
Enriched 10 leads
```

### Track Costs

Add to services:
```javascript
console.log(`API call cost: $${cost.toFixed(4)}`);
```

---

## 🎯 Next Steps

### 1. Get API Keys
- [ ] Google Custom Search
- [ ] Apify
- [ ] Hunter.io
- [ ] OpenAI

### 2. Test Locally
- [ ] Add keys to `.env`
- [ ] Start worker
- [ ] Run test search
- [ ] Verify real data

### 3. Deploy to Railway
- [ ] Add keys to Railway variables
- [ ] Deploy worker service
- [ ] Test in production
- [ ] Monitor costs

### 4. Optimize
- [ ] Implement caching
- [ ] Adjust rate limits
- [ ] Monitor API usage
- [ ] Reduce costs

---

## 📚 Documentation

- **Complete Guide**: `API_INTEGRATION_GUIDE.md`
- **Service Files**: `src/services/`
- **Worker**: `src/worker/index.js`
- **Environment**: `.env.example`

---

## ✨ Benefits

### Before (Mock Functions)
- ❌ Fake data
- ❌ No real verification
- ❌ Basic scoring
- ❌ Limited testing

### After (Real APIs)
- ✅ Real LinkedIn profiles
- ✅ Verified emails
- ✅ AI-powered insights
- ✅ Production-ready
- ✅ Graceful fallbacks
- ✅ Works without APIs (dev)

---

## 🎉 Summary

**You now have**:
- ✅ 4 real API integrations
- ✅ 5 new service files
- ✅ Updated worker
- ✅ Graceful fallbacks
- ✅ Development mode (no APIs needed)
- ✅ Production mode (with APIs)
- ✅ Complete documentation

**Ready to**:
- 🚀 Deploy to production
- 💰 Generate real leads
- 📊 Track real metrics
- 🎯 Scale your business

---

**Start using real APIs now!** 🎉

```bash
# Add your API keys
nano .env

# Start the worker
npm run worker

# Generate real leads!
```
