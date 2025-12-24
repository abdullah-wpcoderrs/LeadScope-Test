# 🚀 SCope - Render Deployment Guide

## 📋 Overview

Deploy SCope (AI-powered lead generation platform) to Render with:
- **Web Service**: Next.js application with custom server
- **Background Worker**: Bull queue processor
- **PostgreSQL**: Managed database
- **Redis**: Managed cache/queue storage

---

## 🏗️ Render Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         RENDER DEPLOYMENT                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │  WEB SERVICE (Next.js + Socket.io)                             │ │
│  │  - ChatGPT-like conversational interface                       │ │
│  │  - Real-time WebSocket connections                             │ │
│  │  - API endpoints for chat & leads                              │ │
│  │  - Auto-scaling based on traffic                               │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                              ↓                                       │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │  BACKGROUND SERVICE (Worker)                                   │ │
│  │  - Lead scraping processor                                     │ │
│  │  - Email verification processor                                │ │
│  │  - AI enrichment processor                                     │ │
│  │  - Bull queue consumer                                         │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                              ↓                                       │
│  ┌──────────────────────┐  ┌──────────────────────────────────────┐ │
│  │  PostgreSQL          │  │  Redis                               │ │
│  │  (Render Managed)    │  │  (Render Managed)                    │ │
│  │  - Users & Sessions  │  │  - Job Queue (Bull)                  │ │
│  │  - Conversations     │  │  - WebSocket State                   │ │
│  │  - Leads & Queries   │  │  - Rate Limiting                     │ │
│  │  - Auto Backups      │  │  - Session Storage                   │ │
│  └──────────────────────┘  └──────────────────────────────────────┘ │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 📦 Render Service Configuration

### 1. Web Service (Main App)

**Service Type**: Web Service
**Runtime**: Node.js
**Build Command**: `npm install && npm run build`
**Start Command**: `npm run start`
**Port**: 3000 (auto-detected)

### 2. Background Service (Worker)

**Service Type**: Background Worker
**Runtime**: Node.js
**Build Command**: `npm install`
**Start Command**: `npm run worker`

### 3. PostgreSQL Database

**Service Type**: PostgreSQL
**Plan**: Starter ($7/month) or Standard ($20/month)
**Version**: 15+

### 4. Redis Instance

**Service Type**: Redis
**Plan**: Starter ($7/month) or Standard ($25/month)
**Version**: 7+

---

## 🔧 Configuration Files

### render.yaml (Infrastructure as Code)
```yaml
services:
  # Main Web Application
  - type: web
    name: scope-web
    env: node
    repo: https://github.com/abdullah-wpcoderrs/LeadScope-Test.git
    buildCommand: npm install && npm run build
    startCommand: npm run start
    plan: starter # or standard
    healthCheckPath: /
    envVars:
      - key: NODE_ENV
        value: production
      - key: DATABASE_URL
        fromDatabase:
          name: scope-postgres
          property: connectionString
      - key: REDIS_URL
        fromService:
          type: redis
          name: scope-redis
          property: connectionString
      - key: OPENAI_API_KEY
        sync: false # Set manually in dashboard
      - key: HUNTER_API_KEY
        sync: false
      - key: APIFY_API_TOKEN
        sync: false
      - key: GOOGLE_API_KEY
        sync: false
      - key: GOOGLE_CSE_ID
        sync: false

  # Background Worker
  - type: worker
    name: scope-worker
    env: node
    repo: https://github.com/abdullah-wpcoderrs/LeadScope-Test.git
    buildCommand: npm install
    startCommand: npm run worker
    plan: starter
    envVars:
      - key: NODE_ENV
        value: production
      - key: DATABASE_URL
        fromDatabase:
          name: scope-postgres
          property: connectionString
      - key: REDIS_URL
        fromService:
          type: redis
          name: scope-redis
          property: connectionString
      - key: OPENAI_API_KEY
        sync: false
      - key: HUNTER_API_KEY
        sync: false
      - key: APIFY_API_TOKEN
        sync: false
      - key: GOOGLE_API_KEY
        sync: false
      - key: GOOGLE_CSE_ID
        sync: false

databases:
  - name: scope-postgres
    databaseName: scope
    user: scope_user
    plan: starter # $7/month

  - name: scope-redis
    plan: starter # $7/month
```

---

## 🚀 Deployment Steps

### Step 1: Prepare Repository

Your code is already on GitHub at: `https://github.com/abdullah-wpcoderrs/LeadScope-Test.git`

### Step 2: Create Render Account & Services

1. Go to [render.com](https://render.com) and sign up
2. Connect your GitHub account
3. Create services in this order:

#### A. Create PostgreSQL Database
1. Dashboard → "New" → "PostgreSQL"
2. Name: `scope-postgres`
3. Database Name: `scope`
4. User: `scope_user`
5. Plan: Starter ($7/month)
6. Click "Create Database"

#### B. Create Redis Instance
1. Dashboard → "New" → "Redis"
2. Name: `scope-redis`
3. Plan: Starter ($7/month)
4. Click "Create Redis"

#### C. Create Web Service
1. Dashboard → "New" → "Web Service"
2. Connect Repository: `abdullah-wpcoderrs/LeadScope-Test`
3. Name: `scope-web`
4. Runtime: Node
5. Build Command: `npm install && npm run build`
6. Start Command: `npm run start`
7. Plan: Starter ($7/month)

#### D. Create Background Worker
1. Dashboard → "New" → "Background Worker"
2. Connect Repository: `abdullah-wpcoderrs/LeadScope-Test`
3. Name: `scope-worker`
4. Runtime: Node
5. Build Command: `npm install`
6. Start Command: `npm run worker`
7. Plan: Starter ($7/month)

### Step 3: Configure Environment Variables

For **BOTH** services (web + worker), add these environment variables:

#### Auto-Generated (Render provides these)
```env
DATABASE_URL=postgresql://scope_user:password@host:port/scope
REDIS_URL=redis://host:port
NODE_ENV=production
```

#### Manual Configuration (Add in Render Dashboard)
```env
# OpenAI
OPENAI_API_KEY=sk-your-openai-key
OPENAI_MODEL=gpt-4

# Hunter.io Email Verification
HUNTER_API_KEY=your-hunter-key

# Apify LinkedIn Scraping
APIFY_API_TOKEN=apify_api_your-token

# Google Custom Search
GOOGLE_API_KEY=your-google-key
GOOGLE_CSE_ID=your-cse-id

# App Configuration
NEXT_PUBLIC_APP_URL=https://scope-web.onrender.com
```

### Step 4: Database Setup

After PostgreSQL is created:

1. Go to your web service → "Shell"
2. Run database migrations:
```bash
npx prisma db push
```

### Step 5: Link Services

In Render dashboard:
1. Web Service → Environment → Add `DATABASE_URL` from PostgreSQL
2. Web Service → Environment → Add `REDIS_URL` from Redis
3. Worker Service → Environment → Add same `DATABASE_URL` and `REDIS_URL`

---

## 📋 Service Configuration Details

### Web Service Settings
```yaml
Name: scope-web
Plan: Starter ($7/month)
Instance Type: 0.5 CPU, 512 MB RAM
Auto-Deploy: Yes (on git push)
Health Check: GET /
Custom Domain: Optional
```

### Worker Service Settings
```yaml
Name: scope-worker
Plan: Starter ($7/month)
Instance Type: 0.5 CPU, 512 MB RAM
Auto-Deploy: Yes (on git push)
Restart Policy: Always
```

### PostgreSQL Settings
```yaml
Name: scope-postgres
Plan: Starter ($7/month)
Storage: 1 GB SSD
Connections: 97 concurrent
Backups: Daily automatic
```

### Redis Settings
```yaml
Name: scope-redis
Plan: Starter ($7/month)
Memory: 25 MB
Connections: 30 concurrent
Persistence: RDB snapshots
```

---

## 💰 Cost Breakdown

| Service | Plan | Monthly Cost |
|---------|------|-------------|
| Web Service | Starter | $7 |
| Worker Service | Starter | $7 |
| PostgreSQL | Starter | $7 |
| Redis | Starter | $7 |
| **Total** | | **$28/month** |

### API Costs (per 1000 leads)
- OpenAI GPT-4: $2-5
- Hunter.io: $10-20
- Apify: $5-15
- Google Custom Search: $5-10
- **Total per 1000 leads**: ~$22-50

---

## 🔧 Render-Specific Optimizations

### 1. Update package.json Scripts

```json
{
  "scripts": {
    "dev": "node server.js",
    "build": "prisma generate && next build",
    "start": "node server.js",
    "worker": "node src/worker/index.js",
    "postinstall": "prisma generate"
  }
}
```

### 2. Health Check Endpoint

Add to your Next.js app:

```javascript
// src/app/api/health/route.ts
export async function GET() {
  return Response.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString() 
  });
}
```

### 3. Render Build Hook (Optional)

For manual deployments:
```bash
curl -X POST https://api.render.com/deploy/srv-YOUR_SERVICE_ID
```

---

## 🚀 Deployment Commands

### Initial Deployment
```bash
# 1. Push code to GitHub
git add .
git commit -m "Deploy to Render"
git push origin main

# 2. Services will auto-deploy from GitHub
# 3. Check logs in Render dashboard
```

### Database Migrations
```bash
# In web service shell
npx prisma db push

# Or via local connection
DATABASE_URL="your-render-postgres-url" npx prisma db push
```

### Manual Redeploy
```bash
# Trigger redeploy via Render dashboard
# Or use deploy hooks
curl -X POST https://api.render.com/deploy/srv-YOUR_WEB_SERVICE_ID
curl -X POST https://api.render.com/deploy/srv-YOUR_WORKER_SERVICE_ID
```

---

## 🔍 Monitoring & Debugging

### 1. Service Logs
- Web Service: Dashboard → scope-web → Logs
- Worker Service: Dashboard → scope-worker → Logs
- Database: Dashboard → scope-postgres → Logs

### 2. Health Checks
- Web Service: `https://scope-web.onrender.com/api/health`
- Database: Check connection in service logs
- Redis: Check connection in service logs

### 3. Performance Monitoring
- Response times in Render dashboard
- Database query performance
- Redis memory usage
- Worker job processing rates

---

## 🔐 Security Best Practices

### 1. Environment Variables
- Never commit API keys to git
- Use Render's environment variable encryption
- Rotate API keys regularly

### 2. Database Security
- Use connection pooling
- Enable SSL connections
- Regular backups (automatic on Render)

### 3. Redis Security
- Use AUTH if available
- Monitor connection limits
- Clear expired sessions

---

## 🚨 Troubleshooting

### Common Issues

#### 1. Build Failures
```bash
# Check build logs in Render dashboard
# Common fixes:
npm install --legacy-peer-deps
npm run build --verbose
```

#### 2. Database Connection Issues
```bash
# Verify DATABASE_URL format
postgresql://user:password@host:port/database

# Test connection
npx prisma db push --preview-feature
```

#### 3. Worker Not Processing Jobs
```bash
# Check Redis connection
# Verify REDIS_URL format
redis://host:port

# Check worker logs for errors
```

#### 4. WebSocket Connection Issues
```bash
# Ensure proper CORS configuration
# Check if Render supports WebSockets (it does)
# Verify Socket.io client configuration
```

---

## 📈 Scaling Options

### Horizontal Scaling
- Upgrade to Standard plan for auto-scaling
- Add multiple worker instances
- Use Redis for session sharing

### Vertical Scaling
- Upgrade to higher CPU/RAM plans
- Optimize database queries
- Implement caching strategies

### Performance Optimization
- Enable Next.js static optimization
- Use Redis for caching API responses
- Implement database connection pooling

---

## ✅ Deployment Checklist

### Pre-Deployment
- [ ] Code pushed to GitHub
- [ ] Environment variables documented
- [ ] Database schema finalized
- [ ] API keys obtained

### Render Setup
- [ ] PostgreSQL database created
- [ ] Redis instance created
- [ ] Web service configured
- [ ] Worker service configured
- [ ] Environment variables set

### Post-Deployment
- [ ] Database migrations run
- [ ] Health checks passing
- [ ] WebSocket connections working
- [ ] Background jobs processing
- [ ] API endpoints responding
- [ ] Custom domain configured (optional)

---

## 🎯 Next Steps

1. **Deploy to Render** using this guide
2. **Test all functionality** (chat, scraping, WebSocket)
3. **Monitor performance** and optimize as needed
4. **Set up custom domain** (optional)
5. **Implement monitoring/alerting**
6. **Plan for scaling** based on usage

Ready to deploy? Follow the steps above and your SCope application will be live on Render!