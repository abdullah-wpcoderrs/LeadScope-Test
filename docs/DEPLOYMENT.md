# 🚀 SCope Deployment Guide

Complete guide to deploy SCope on Railway with PostgreSQL and Redis.

## 📋 Prerequisites

- Railway account ([railway.app](https://railway.app))
- GitHub repository with SCope code
- API keys ready:
  - OpenAI API key
  - Hunter.io API key
  - Apify API token
  - Google Custom Search API key & CSE ID

## 🎯 Deployment Steps

### Step 1: Install Railway CLI

```bash
npm install -g @railway/cli
railway login
```

### Step 2: Create New Project

```bash
cd scope
railway init
```

Select "Create new project" and give it a name (e.g., "scope-production")

### Step 3: Add Database Services

```bash
# Add PostgreSQL
railway add

# Select "PostgreSQL" from the list
# Railway will automatically inject DATABASE_URL

# Add Redis
railway add

# Select "Redis" from the list
# Railway will automatically inject REDIS_URL
```

### Step 4: Configure Main Application

1. In Railway dashboard, go to your project
2. Click "New Service" → "GitHub Repo"
3. Connect your SCope repository
4. Railway will auto-detect Next.js and deploy

### Step 5: Set Environment Variables

In Railway dashboard, go to your main service → Variables:

```env
# OpenAI
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4-turbo-preview

# Hunter.io
HUNTER_API_KEY=your_hunter_key

# Apify
APIFY_API_TOKEN=apify_api_...

# Google Custom Search
GOOGLE_API_KEY=your_google_key
GOOGLE_CSE_ID=your_cse_id

# App URLs (will be provided by Railway)
NEXT_PUBLIC_APP_URL=${{RAILWAY_PUBLIC_DOMAIN}}
NEXT_PUBLIC_WS_URL=${{RAILWAY_PUBLIC_DOMAIN}}

# Concurrency
MAX_CONCURRENT_JOBS=10
MAX_JOBS_PER_USER=2
SCRAPER_BATCH_SIZE=10

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=20

# Session
SESSION_SECRET=your_random_secret_key_here
```

### Step 6: Run Database Migrations

After first deployment:

```bash
# Connect to your Railway project
railway link

# Run migrations
railway run npx prisma migrate deploy

# Or generate Prisma client
railway run npx prisma generate
```

### Step 7: Deploy Worker Service

The worker needs to run as a separate service:

1. In Railway dashboard, click "New Service"
2. Select same GitHub repository
3. Configure the service:
   - **Name**: scope-worker
   - **Build Command**: `npm install`
   - **Start Command**: `npm run worker`
4. Add same environment variables as main service
5. Deploy

### Step 8: Verify Deployment

1. Check main service logs:
```bash
railway logs
```

2. Check worker logs:
```bash
railway logs --service scope-worker
```

3. Visit your app URL (provided by Railway)

## 🔧 Configuration

### Custom Domain (Optional)

1. Go to Settings → Domains
2. Add your custom domain
3. Update DNS records as instructed
4. Update environment variables:
```env
NEXT_PUBLIC_APP_URL=https://yourdomain.com
NEXT_PUBLIC_WS_URL=https://yourdomain.com
```

### Scaling

#### Vertical Scaling
- Go to Settings → Resources
- Increase memory/CPU as needed

#### Horizontal Scaling (Worker)
- Duplicate worker service
- Railway will load balance automatically

### Monitoring

1. **Logs**: Railway dashboard → Logs tab
2. **Metrics**: Railway dashboard → Metrics tab
3. **Database**: Use Prisma Studio locally:
```bash
railway run npx prisma studio
```

## 🐛 Troubleshooting

### Issue: Socket.io Connection Failed

**Solution**:
1. Check `NEXT_PUBLIC_WS_URL` is set correctly
2. Ensure it matches your Railway domain
3. Check browser console for CORS errors

### Issue: Database Connection Error

**Solution**:
```bash
# Verify DATABASE_URL is set
railway variables

# Regenerate Prisma client
railway run npx prisma generate

# Check database connection
railway run npx prisma db push
```

### Issue: Worker Not Processing Jobs

**Solution**:
1. Check worker service is running:
```bash
railway logs --service scope-worker
```

2. Verify Redis connection:
```bash
railway run node -e "const Redis = require('ioredis'); const redis = new Redis(process.env.REDIS_URL); redis.ping().then(console.log);"
```

3. Check queue status in Redis:
```bash
railway run npx bull-board
```

### Issue: Build Failures

**Solution**:
1. Check Node.js version (should be 18+)
2. Clear build cache:
   - Railway dashboard → Settings → Clear Build Cache
3. Check package.json scripts are correct

### Issue: High Memory Usage

**Solution**:
1. Increase memory limit in Railway settings
2. Optimize worker concurrency:
```env
MAX_CONCURRENT_JOBS=5  # Reduce from 10
```

## 📊 Cost Optimization

### Railway Pricing Tiers

**Hobby Plan** ($5/month):
- Not recommended for production
- Limited resources

**Pro Plan** ($20/month + usage):
- Recommended for production
- Pay for what you use

### Estimated Monthly Costs

**Railway Services**:
- Main app: $10-15
- Worker: $10-15
- PostgreSQL: $5-10
- Redis: $5
- **Total**: ~$30-45/month

**API Costs** (per 1000 leads):
- OpenAI: $2-5
- Hunter.io: $10-20
- Apify: $5-15
- **Total**: ~$17-40 per 1000 leads

### Cost Reduction Tips

1. **Use Railway's Free Tier** for development
2. **Optimize API calls**:
   - Cache OpenAI responses
   - Batch email verifications
   - Rate limit scraping
3. **Scale down during off-hours**:
   - Reduce worker replicas
   - Use Railway's sleep feature
4. **Monitor usage**:
   - Set up billing alerts
   - Track API usage

## 🔐 Security Best Practices

### Environment Variables
- Never commit `.env` files
- Rotate API keys regularly
- Use Railway's secret management

### Database
- Enable SSL connections
- Regular backups (Railway auto-backups)
- Limit database access

### API Keys
- Use separate keys for dev/prod
- Monitor API usage for anomalies
- Set up rate limiting

## 📈 Performance Optimization

### Database
```sql
-- Add indexes for common queries
CREATE INDEX idx_leads_email ON leads(person_email);
CREATE INDEX idx_leads_score ON leads(ai_score DESC);
CREATE INDEX idx_search_status ON search_queries(status);
```

### Caching
```typescript
// Cache OpenAI responses
const cacheKey = `ai:${hash(prompt)}`;
const cached = await redis.get(cacheKey);
if (cached) return JSON.parse(cached);
```

### Connection Pooling
```env
DATABASE_URL="postgresql://...?connection_limit=10"
```

## 🔄 CI/CD Setup

### Automatic Deployments

Railway automatically deploys on git push to main branch.

### Manual Deployments

```bash
# Deploy specific branch
railway up --branch staging

# Deploy with environment
railway up --environment production
```

### Rollback

```bash
# View deployments
railway deployments

# Rollback to previous
railway rollback
```

## 📞 Support

### Railway Support
- Dashboard: [railway.app](https://railway.app)
- Discord: [discord.gg/railway](https://discord.gg/railway)
- Docs: [docs.railway.app](https://docs.railway.app)

### SCope Issues
- GitHub Issues: [your-repo]/issues
- Documentation: See README.md

## ✅ Post-Deployment Checklist

- [ ] Main service deployed and running
- [ ] Worker service deployed and running
- [ ] PostgreSQL connected
- [ ] Redis connected
- [ ] Database migrations run
- [ ] Environment variables set
- [ ] Custom domain configured (optional)
- [ ] SSL certificate active
- [ ] Monitoring set up
- [ ] Backup strategy in place
- [ ] API keys secured
- [ ] Test lead generation flow
- [ ] Check real-time updates work
- [ ] Verify CSV export works
- [ ] Load test with multiple users

---

🎉 **Congratulations!** SCope is now live on Railway!

Visit your app at: `https://your-app.railway.app`
