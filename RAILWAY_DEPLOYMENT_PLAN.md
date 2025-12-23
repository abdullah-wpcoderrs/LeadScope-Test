# 🚀 LeadScrape AI - Railway Deployment Plan (Refactored)

## 📋 **OVERVIEW**

Transform the n8n workflow into a modern, ChatGPT-like web application with:
- **Frontend**: React-based conversational UI
- **Backend**: Node.js/Express API with WebSocket support
- **Database**: PostgreSQL (Railway managed)
- **Queue**: Redis + Bull for background jobs
- **AI**: OpenAI GPT-4.1 for intelligent lead generation

---

## 🏗️ **SYSTEM ARCHITECTURE**

```
┌─────────────────────────────────────────────────────────────────────┐
│                         RAILWAY DEPLOYMENT                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │  FRONTEND (React + Vite)                                       │ │
│  │  - ChatGPT-like conversational interface                       │ │
│  │  - Real-time updates via WebSocket                             │ │
│  │  - Lead results table with filters                             │ │
│  │  - User authentication (optional)                              │ │
│  │  - Export to CSV/Excel                                         │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                              ↓ HTTP/WS                               │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │  BACKEND API (Express.js)                                      │ │
│  │  - REST API endpoints                                          │ │
│  │  - WebSocket server (Socket.io)                                │ │
│  │  - Session management                                          │ │
│  │  - Authentication middleware                                   │ │
│  │  - Rate limiting per user                                      │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                              ↓                                       │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │  WORKER SERVICE (Background Jobs)                              │ │
│  │  - Lead scraping processor                                     │ │
│  │  - Email verification processor                                │ │
│  │  - AI enrichment processor                                     │ │
│  │  - Concurrent job execution                                    │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                              ↓                                       │
│  ┌──────────────────────┐  ┌──────────────────────────────────────┐ │
│  │  PostgreSQL          │  │  Redis                               │ │
│  │  (Railway Plugin)    │  │  (Railway Plugin)                    │ │
│  │  - Users             │  │  - Job Queue                         │ │
│  │  - Conversations     │  │  - Session Store                     │ │
│  │  - Leads             │  │  - Rate Limiting                     │ │
│  │  - Search Queries    │  │  - WebSocket State                   │ │
│  └──────────────────────┘  └──────────────────────────────────────┘ │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘

External APIs:
├── OpenAI GPT-4.1 (Conversation + Enrichment)
├── Apify (LinkedIn Scraping)
├── Hunter.io (Email Verification)
└── Google Custom Search (Lead Discovery)
```

---

## 📦 **PROJECT STRUCTURE**

```
leadscrap-ai/
├── frontend/                          # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Chat/
│   │   │   │   ├── ChatInterface.jsx  # Main chat UI
│   │   │   │   ├── MessageBubble.jsx  # Chat messages
│   │   │   │   ├── InputBox.jsx       # User input
│   │   │   │   └── TypingIndicator.jsx
│   │   │   ├── Dashboard/
│   │   │   │   ├── LeadsTable.jsx     # Results table
│   │   │   │   ├── LeadCard.jsx       # Individual lead
│   │   │   │   ├── Filters.jsx        # Filter controls
│   │   │   │   └── ExportButton.jsx   # CSV/Excel export
│   │   │   ├── Layout/
│   │   │   │   ├── Header.jsx
│   │   │   │   ├── Sidebar.jsx
│   │   │   │   └── Footer.jsx
│   │   │   └── Auth/
│   │   │       ├── Login.jsx
│   │   │       └── Register.jsx
│   │   ├── hooks/
│   │   │   ├── useChat.js             # Chat logic
│   │   │   ├── useWebSocket.js        # WS connection
│   │   │   └── useLeads.js            # Lead data
│   │   ├── services/
│   │   │   ├── api.js                 # API client
│   │   │   └── socket.js              # Socket.io client
│   │   ├── store/
│   │   │   └── index.js               # Zustand/Redux store
│   │   ├── utils/
│   │   │   ├── formatters.js
│   │   │   └── validators.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── backend/                           # Node.js Backend
│   ├── src/
│   │   ├── server.js                  # Express + Socket.io server
│   │   ├── worker.js                  # Bull worker process
│   │   ├── config/
│   │   │   ├── database.js            # PostgreSQL config
│   │   │   ├── redis.js               # Redis config
│   │   │   └── env.js                 # Environment variables
│   │   ├── models/                    # Sequelize/Prisma models
│   │   │   ├── User.js
│   │   │   ├── Conversation.js
│   │   │   ├── Message.js
│   │   │   ├── SearchQuery.js
│   │   │   └── Lead.js
│   │   ├── controllers/
│   │   │   ├── chat.controller.js     # Chat endpoints
│   │   │   ├── lead.controller.js     # Lead CRUD
│   │   │   └── auth.controller.js     # Authentication
│   │   ├── services/
│   │   │   ├── ai/
│   │   │   │   ├── openai.service.js  # GPT-4.1 integration
│   │   │   │   ├── structure-agent.js # Field extraction
│   │   │   │   └── enrichment-agent.js # Lead scoring
│   │   │   ├── scraping/
│   │   │   │   ├── google-search.service.js
│   │   │   │   ├── apollo-scraper.service.js
│   │   │   │   └── linkedin-posts.service.js
│   │   │   ├── verification/
│   │   │   │   └── hunter.service.js
│   │   │   └── database/
│   │   │       └── lead.service.js
│   │   ├── queues/
│   │   │   ├── queue.config.js        # Bull setup
│   │   │   └── processors/
│   │   │       ├── scrape.processor.js
│   │   │       ├── verify.processor.js
│   │   │       └── enrich.processor.js
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js
│   │   │   ├── rate-limiter.middleware.js
│   │   │   └── error-handler.middleware.js
│   │   ├── routes/
│   │   │   ├── chat.routes.js
│   │   │   ├── lead.routes.js
│   │   │   └── auth.routes.js
│   │   ├── sockets/
│   │   │   └── chat.socket.js         # WebSocket handlers
│   │   ├── utils/
│   │   │   ├── session-manager.js
│   │   │   ├── data-normalizer.js
│   │   │   └── logger.js
│   │   └── workflows/
│   │       └── lead-generation.workflow.js
│   ├── prisma/
│   │   └── schema.prisma              # Database schema
│   ├── package.json
│   └── Dockerfile
│
├── shared/                            # Shared types/constants
│   ├── types.ts
│   └── constants.ts
│
├── docker-compose.yml                 # Local development
├── railway.json                       # Railway config
├── .env.example
└── README.md
```

---

## 🗄️ **DATABASE SCHEMA (PostgreSQL)**

```sql
-- Users table (optional - for authentication)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE,
  password_hash VARCHAR(255),
  name VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Conversations table
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  session_id VARCHAR(255) UNIQUE NOT NULL,
  title VARCHAR(255),
  status VARCHAR(50) DEFAULT 'active', -- active, completed, archived
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Messages table (chat history)
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL, -- user, assistant, system
  content TEXT NOT NULL,
  metadata JSONB, -- Store structured data from agent
  created_at TIMESTAMP DEFAULT NOW()
);

-- Search queries table
CREATE TABLE search_queries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
  service_keywords TEXT[], -- ["CEO", "CTO"]
  target_industries TEXT[], -- ["Oil & Energy"]
  target_locations TEXT[], -- ["Nigeria"]
  company_size VARCHAR(50),
  number_of_leads INTEGER,
  status VARCHAR(50) DEFAULT 'pending', -- pending, processing, completed, failed
  google_search_query TEXT,
  total_leads_found INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);

-- Leads table (main data storage)
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  search_query_id UUID REFERENCES search_queries(id) ON DELETE CASCADE,
  
  -- Personal Information
  full_name VARCHAR(255),
  person_title VARCHAR(255),
  person_email VARCHAR(255),
  person_phone VARCHAR(100),
  person_location VARCHAR(255),
  person_linkedin_url TEXT,
  
  -- Organization Information
  organization_name VARCHAR(255),
  organization_industry VARCHAR(255),
  organization_num_employees INTEGER,
  organization_website TEXT,
  organization_linkedin_url TEXT,
  
  -- Email Verification
  email_status VARCHAR(50), -- valid, invalid, accept_all_valid, in_progress
  email_verified BOOLEAN DEFAULT FALSE,
  hunter_score INTEGER,
  
  -- AI Scoring & Enrichment
  ai_score INTEGER, -- 0-100
  score_breakdown JSONB, -- {authority_score, company_fit, etc.}
  service_tags TEXT[], -- ["Payroll Outsourcing", "L&D"]
  summary TEXT,
  company_intelligence TEXT,
  
  -- Metadata
  data_completeness INTEGER, -- 0-100
  content_source VARCHAR(50), -- LinkedIn Posts, Website Content, Both
  source VARCHAR(100), -- Apollo via Apify, Google Search
  enriched_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  
  -- Indexes for fast queries
  INDEX idx_search_query (search_query_id),
  INDEX idx_email (person_email),
  INDEX idx_organization (organization_name),
  INDEX idx_ai_score (ai_score),
  INDEX idx_email_verified (email_verified)
);

-- Job status tracking
CREATE TABLE jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  search_query_id UUID REFERENCES search_queries(id) ON DELETE CASCADE,
  job_type VARCHAR(50), -- scrape, verify, enrich
  status VARCHAR(50) DEFAULT 'pending', -- pending, processing, completed, failed
  progress INTEGER DEFAULT 0, -- 0-100
  error_message TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  started_at TIMESTAMP,
  completed_at TIMESTAMP
);
```

---

## 🎨 **FRONTEND FEATURES**

### **1. Chat Interface (ChatGPT-like)**

```jsx
// Main chat interface
<ChatInterface>
  <MessageList>
    <MessageBubble role="assistant">
      Hi! I'm LeadScrape AI. I can help you find targeted leads.
      What job titles are you looking for?
    </MessageBubble>
    
    <MessageBubble role="user">
      I want CEOs in Oil & Energy companies in Nigeria
    </MessageBubble>
    
    <MessageBubble role="assistant">
      Great! I can find CEOs in Oil & Energy companies in Nigeria.
      
      What minimum company size are you targeting?
      - 1+ employees
      - 50+ employees
      - 100+ employees
      - 200+ employees
      - 500+ employees
      - 1000+ employees
      - 5000+ employees
    </MessageBubble>
    
    <TypingIndicator /> {/* Shows when AI is thinking */}
  </MessageList>
  
  <InputBox 
    placeholder="Type your message..."
    onSend={handleSend}
  />
</ChatInterface>
```

### **2. Leads Dashboard**

```jsx
<Dashboard>
  <Filters>
    <SearchBar placeholder="Search leads..." />
    <FilterDropdown label="Industry" />
    <FilterDropdown label="Location" />
    <FilterDropdown label="AI Score" />
    <FilterDropdown label="Email Status" />
  </Filters>
  
  <LeadsTable>
    <LeadCard
      name="John Doe"
      title="CEO"
      company="Acme Corp"
      email="john@acme.com"
      aiScore={85}
      emailVerified={true}
      serviceTags={["Payroll Outsourcing", "L&D"]}
    />
    {/* More leads... */}
  </LeadsTable>
  
  <ExportButton formats={["CSV", "Excel", "JSON"]} />
</Dashboard>
```

### **3. Real-time Progress Updates**

```jsx
// WebSocket updates during scraping
<ProgressModal>
  <ProgressBar value={45} />
  <StatusText>
    🔍 Searching LinkedIn profiles... (45/100)
  </StatusText>
  <LiveFeed>
    ✅ Found: John Doe - CEO at Acme Corp
    ✅ Found: Jane Smith - CEO at Beta Inc
    ⏳ Verifying emails...
  </LiveFeed>
</ProgressModal>
```

---

## 🔌 **API ENDPOINTS**

### **Chat Endpoints**

```javascript
POST   /api/chat/message
  Body: { sessionId, message }
  Response: { reply, status, metadata }

GET    /api/chat/history/:sessionId
  Response: { messages: [...] }

DELETE /api/chat/session/:sessionId
  Response: { success: true }
```

### **Lead Endpoints**

```javascript
GET    /api/leads
  Query: { searchQueryId, page, limit, filters }
  Response: { leads: [...], total, page }

GET    /api/leads/:id
  Response: { lead: {...} }

POST   /api/leads/export
  Body: { searchQueryId, format: 'csv' | 'excel' }
  Response: File download

GET    /api/leads/stats/:searchQueryId
  Response: { total, verified, avgScore, ... }
```

### **Search Query Endpoints**

```javascript
GET    /api/queries
  Response: { queries: [...] }

GET    /api/queries/:id
  Response: { query: {...}, leads: [...] }

POST   /api/queries/:id/retry
  Response: { jobId, status }
```

---

## 🔄 **WORKFLOW IMPLEMENTATION**

### **Phase 1: User Message → AI Processing**

```javascript
// 1. User sends message via WebSocket
socket.emit('chat:message', {
  sessionId: 'abc123',
  message: 'I want CEOs in Nigeria'
});

// 2. Backend receives and processes
async function handleChatMessage(socket, data) {
  const { sessionId, message } = data;
  
  // Load conversation context from PostgreSQL
  const conversation = await getConversation(sessionId);
  const history = await getMessages(conversation.id);
  
  // Call Structure Agent (GPT-4.1)
  const agentResponse = await structureAgent.process({
    message,
    history,
    context: conversation.metadata
  });
  
  // Save message to database
  await saveMessage(conversation.id, 'user', message);
  await saveMessage(conversation.id, 'assistant', agentResponse.reply);
  
  // Update conversation metadata
  await updateConversation(conversation.id, {
    metadata: agentResponse.extractedFields
  });
  
  // Send response back to user
  socket.emit('chat:response', {
    reply: agentResponse.reply,
    status: agentResponse.status, // incomplete-data, needs-confirmation, start-search
    fields: agentResponse.extractedFields
  });
  
  // If ready to search, create job
  if (agentResponse.status === 'start-search') {
    const searchQuery = await createSearchQuery(conversation.id, agentResponse.extractedFields);
    const job = await scraperQueue.add('scrape-leads', {
      searchQueryId: searchQuery.id,
      fields: agentResponse.extractedFields
    });
    
    socket.emit('search:started', {
      searchQueryId: searchQuery.id,
      jobId: job.id
    });
  }
}
```

### **Phase 2: Background Job Processing**

```javascript
// Worker processes scraping job
scraperQueue.process('scrape-leads', async (job) => {
  const { searchQueryId, fields } = job.data;
  
  try {
    // Update status
    await updateSearchQuery(searchQueryId, { status: 'processing' });
    
    // Step 1: Google Custom Search
    job.progress(10);
    const linkedinUrls = await googleSearchService.search({
      query: `${fields.serviceKeywords} ${fields.targetIndustries} ${fields.targetLocations}`
    });
    
    // Step 2: Apollo/Apify Scraping
    job.progress(30);
    const rawLeads = await apolloScraperService.scrape(linkedinUrls);
    
    // Step 3: Email Verification (parallel)
    job.progress(50);
    const verifiedLeads = await Promise.all(
      rawLeads.map(lead => hunterService.verify(lead.email))
    );
    
    // Step 4: LinkedIn Posts Scraping
    job.progress(70);
    const enrichedLeads = await Promise.all(
      verifiedLeads.map(async lead => {
        const posts = await linkedinPostsService.scrape(lead.organization_linkedin_url);
        return { ...lead, linkedin_posts: posts };
      })
    );
    
    // Step 5: AI Enrichment & Scoring
    job.progress(85);
    const scoredLeads = await Promise.all(
      enrichedLeads.map(lead => enrichmentAgent.score(lead))
    );
    
    // Step 6: Save to PostgreSQL
    job.progress(95);
    await Lead.bulkCreate(
      scoredLeads.map(lead => ({
        search_query_id: searchQueryId,
        ...lead
      }))
    );
    
    // Update search query
    await updateSearchQuery(searchQueryId, {
      status: 'completed',
      total_leads_found: scoredLeads.length,
      completed_at: new Date()
    });
    
    job.progress(100);
    
    // Notify user via WebSocket
    io.to(job.data.sessionId).emit('search:completed', {
      searchQueryId,
      totalLeads: scoredLeads.length
    });
    
  } catch (error) {
    await updateSearchQuery(searchQueryId, {
      status: 'failed',
      error_message: error.message
    });
    throw error;
  }
});
```

---

## 🔐 **ENVIRONMENT VARIABLES**

```env
# Server Configuration
NODE_ENV=production
PORT=3000
FRONTEND_URL=https://your-frontend.railway.app
BACKEND_URL=https://your-backend.railway.app

# Database (Railway auto-injects)
DATABASE_URL=postgresql://user:pass@host:port/db

# Redis (Railway auto-injects)
REDIS_URL=redis://host:port

# JWT Authentication (optional)
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d

# OpenAI
OPENAI_API_KEY=your_openai_key
OPENAI_MODEL=gpt-4.1-2025-04-14

# Hunter.io
HUNTER_API_KEY=bdef78d4c54037d0ca56f4e3e7bd49cf26a23a72

# Apify
APIFY_API_TOKEN=apify_api_YOUR_TOKEN_HERE

# Google Custom Search
GOOGLE_API_KEY=your_google_key
GOOGLE_CSE_ID=your_cse_id

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=20

# Concurrency
MAX_CONCURRENT_JOBS=10
MAX_JOBS_PER_USER=2
SCRAPER_BATCH_SIZE=10
```

---

## 🚀 **DEPLOYMENT STEPS**

### **Step 1: Setup Railway Project**

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Create new project
railway init

# Add PostgreSQL
railway add postgresql

# Add Redis
railway add redis
```

### **Step 2: Deploy Backend**

```bash
cd backend
railway up

# Run migrations
railway run npx prisma migrate deploy

# Start worker (separate service)
railway run npm run worker
```

### **Step 3: Deploy Frontend**

```bash
cd frontend
railway up

# Set environment variables
railway variables set VITE_API_URL=https://your-backend.railway.app
```

### **Step 4: Configure Services**

```json
// railway.json
{
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "numReplicas": 1,
    "sleepApplication": false,
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
}
```

---

## 💰 **COST ESTIMATION**

### **Railway Costs**
- **Hobby Plan**: $5/month (not recommended for production)
- **Pro Plan**: $20/month + usage
  - Backend API: ~$10-15/month
  - Worker Service: ~$10-15/month
  - PostgreSQL: ~$5-10/month
  - Redis: ~$5/month
  - Frontend (static): ~$0-5/month
- **Total**: ~$30-50/month

### **API Costs (per 1000 leads)**
- OpenAI GPT-4.1: $2-5
- Hunter.io: $10-20
- Apify: $5-15
- Google Custom Search: $5-10
- **Total per 1000 leads**: ~$22-50

---

## ✅ **ADVANTAGES**

1. ✅ **Public Access**: Anyone can use without Telegram
2. ✅ **Better UX**: Modern chat interface like ChatGPT
3. ✅ **Data Ownership**: Full control with PostgreSQL
4. ✅ **Scalable**: Easy to add features (auth, teams, API)
5. ✅ **Professional**: Can monetize with subscriptions
6. ✅ **Exportable**: Users can download their leads
7. ✅ **Searchable**: Query historical leads easily
8. ✅ **Analytics**: Track usage, popular queries, etc.

---

## 🎯 **OPTIONAL ENHANCEMENTS**

### **Phase 2 Features**
- 🔐 User authentication & accounts
- 💳 Stripe integration for paid plans
- 📊 Analytics dashboard
- 🔔 Email notifications
- 📱 Mobile responsive design
- 🌐 Multi-language support
- 🤝 Team collaboration features
- 📈 Lead scoring history & trends

### **Phase 3 Features**
- 🔌 REST API for developers
- 🪝 Webhooks for integrations
- 🔄 CRM integrations (Salesforce, HubSpot)
- 🤖 Custom AI agents per industry
- 📧 Email outreach campaigns
- 📞 Phone number enrichment
- 🎯 Lead scoring ML models

---

## 📝 **NEXT STEPS**

**Ready to build?**

1. ✅ Create complete frontend (React + Vite + Tailwind)
2. ✅ Create complete backend (Express + Socket.io + Prisma)
3. ✅ Implement all services (OpenAI, Apify, Hunter.io)
4. ✅ Setup database migrations
5. ✅ Create Docker configs
6. ✅ Write deployment documentation
7. ✅ Add testing suite

**Shall I proceed with building the complete codebase?**
