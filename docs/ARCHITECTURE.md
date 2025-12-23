# 🏗️ SCope Architecture Documentation

Complete technical architecture of the SCope platform.

## 🎯 System Overview

SCope is a real-time, AI-powered lead generation platform built with a modern microservices architecture.

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  React 19 + Next.js 15 (App Router)                        │ │
│  │  - Chat Interface                                          │ │
│  │  - Leads Dashboard                                         │ │
│  │  - Real-time Updates (Socket.io Client)                   │ │
│  │  - State Management (Zustand)                             │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              ↕ HTTP/WebSocket
┌─────────────────────────────────────────────────────────────────┐
│                       APPLICATION LAYER                          │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Next.js Server + Socket.io                                │ │
│  │  - WebSocket Server                                        │ │
│  │  - API Routes                                              │ │
│  │  - Session Management                                      │ │
│  │  - Request Routing                                         │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              ↕ Bull Queue
┌─────────────────────────────────────────────────────────────────┐
│                        WORKER LAYER                              │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Background Job Processor                                   │ │
│  │  - Lead Scraping                                           │ │
│  │  - Email Verification                                      │ │
│  │  - AI Enrichment                                           │ │
│  │  - Progress Updates                                        │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              ↕ Database Queries
┌─────────────────────────────────────────────────────────────────┐
│                         DATA LAYER                               │
│  ┌──────────────────────┐  ┌──────────────────────────────────┐ │
│  │  PostgreSQL          │  │  Redis                           │ │
│  │  - Conversations     │  │  - Job Queue                     │ │
│  │  - Messages          │  │  - Session Store                 │ │
│  │  - Search Queries    │  │  - Rate Limiting                 │ │
│  │  - Leads             │  │  - Cache                         │ │
│  │  - Jobs              │  │                                  │ │
│  └──────────────────────┘  └──────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              ↕ API Calls
┌─────────────────────────────────────────────────────────────────┐
│                      EXTERNAL SERVICES                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐   │
│  │ OpenAI   │  │ Hunter.io│  │  Apify   │  │ Google CSE   │   │
│  │ GPT-4    │  │  Email   │  │ LinkedIn │  │   Search     │   │
│  │  Agent   │  │  Verify  │  │  Scraper │  │   Engine     │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow

### 1. User Message Flow

```
User Types Message
       ↓
Frontend (React)
       ↓
Socket.io Client
       ↓
WebSocket Connection
       ↓
Socket.io Server
       ↓
Chat Handler
       ↓
Save to PostgreSQL
       ↓
OpenAI Structure Agent
       ↓
Extract Fields
       ↓
Update Conversation
       ↓
Send Response via WebSocket
       ↓
Frontend Updates UI
```

### 2. Lead Generation Flow

```
User Confirms Search
       ↓
Create SearchQuery (PostgreSQL)
       ↓
Add Job to Bull Queue (Redis)
       ↓
Worker Picks Up Job
       ↓
┌─────────────────────────────┐
│  Step 1: Google Search      │ (10%)
│  - Find LinkedIn URLs       │
└─────────────────────────────┘
       ↓
┌─────────────────────────────┐
│  Step 2: Scrape Profiles    │ (30-60%)
│  - Apify LinkedIn Scraper   │
│  - Extract contact info     │
└─────────────────────────────┘
       ↓
┌─────────────────────────────┐
│  Step 3: Verify Emails      │ (60-80%)
│  - Hunter.io API            │
│  - Check deliverability     │
└─────────────────────────────┘
       ↓
┌─────────────────────────────┐
│  Step 4: AI Enrichment      │ (80-95%)
│  - OpenAI scoring           │
│  - Service tagging          │
└─────────────────────────────┘
       ↓
┌─────────────────────────────┐
│  Step 5: Save to Database   │ (95-100%)
│  - Store in PostgreSQL      │
│  - Emit via WebSocket       │
└─────────────────────────────┘
       ↓
Frontend Displays Leads
```

---

## 🗄️ Database Schema

### Entity Relationship Diagram

```
┌─────────────┐
│    User     │
│ (Optional)  │
└──────┬──────┘
       │ 1:N
       ↓
┌─────────────────┐
│  Conversation   │
│  - sessionId    │
│  - status       │
│  - metadata     │
└────┬────────┬───┘
     │ 1:N    │ 1:N
     ↓        ↓
┌─────────┐  ┌──────────────┐
│ Message │  │ SearchQuery  │
│ - role  │  │ - keywords   │
│ - text  │  │ - industries │
└─────────┘  │ - locations  │
             │ - status     │
             └───┬──────┬───┘
                 │ 1:N  │ 1:N
                 ↓      ↓
            ┌────────┐ ┌─────┐
            │  Lead  │ │ Job │
            │ - name │ │ - % │
            │ - email│ └─────┘
            │ - score│
            └────────┘
```

### Table Details

#### conversations
- Primary key: `id` (UUID)
- Unique: `sessionId`
- Stores: Chat session data
- Relations: messages, search_queries

#### messages
- Primary key: `id` (UUID)
- Foreign key: `conversationId`
- Stores: Chat history
- Indexed: conversationId

#### search_queries
- Primary key: `id` (UUID)
- Foreign key: `conversationId`
- Stores: Lead search parameters
- Relations: leads, jobs
- Indexed: conversationId, status

#### leads
- Primary key: `id` (UUID)
- Foreign key: `searchQueryId`
- Stores: Generated leads with scores
- Indexed: searchQueryId, personEmail, aiScore

#### jobs
- Primary key: `id` (UUID)
- Foreign key: `searchQueryId`
- Stores: Background job status
- Indexed: searchQueryId, status

---

## 🔌 Component Architecture

### Frontend Components

```
App (layout.tsx)
  └── ChatInterface
      ├── MessageList
      │   ├── MessageBubble (user)
      │   ├── MessageBubble (assistant)
      │   └── TypingIndicator
      ├── InputBox
      └── LeadsPanel
          ├── Filters
          ├── SearchBar
          └── LeadCard[]
```

### Backend Services

```
Server (server.js)
  ├── Socket.io Server
  │   └── Chat Handler
  │       ├── Structure Agent
  │       ├── Conversation Manager
  │       └── Job Creator
  └── Next.js App
      └── API Routes
```

### Worker Services

```
Worker (worker/index.js)
  └── Job Processor
      ├── Google Search Service
      ├── Apollo Scraper Service
      ├── Hunter Verification Service
      ├── AI Enrichment Service
      └── Database Service
```

---

## 🔐 Security Architecture

### Authentication Flow (Future)

```
User Login
    ↓
NextAuth.js
    ↓
JWT Token
    ↓
Stored in Cookie
    ↓
Sent with Requests
    ↓
Verified by Middleware
    ↓
Access Granted
```

### Current Security Measures

1. **Environment Variables**: Secrets not in code
2. **CORS**: Restricted origins
3. **Rate Limiting**: Per-user limits
4. **Input Validation**: Zod schemas
5. **SQL Injection**: Prisma ORM
6. **XSS**: React auto-escaping

---

## 📡 API Integration Architecture

### OpenAI Integration

```
User Message
    ↓
Structure Agent
    ↓
Build Prompt with Context
    ↓
OpenAI API Call
    ↓
Parse JSON Response
    ↓
Extract Fields
    ↓
Return to Handler
```

### Hunter.io Integration

```
Email Address
    ↓
Hunter API Request
    ↓
Verification Response
    ↓
Parse Status & Score
    ↓
Update Lead Record
```

### Apify Integration

```
LinkedIn URLs
    ↓
Apify Actor Call
    ↓
Scraping Process
    ↓
Profile Data
    ↓
Parse & Normalize
    ↓
Return Lead Data
```

---

## 🚀 Deployment Architecture

### Railway Deployment

```
┌─────────────────────────────────────────┐
│         Railway Project                  │
├─────────────────────────────────────────┤
│                                          │
│  ┌────────────────────────────────────┐ │
│  │  Service 1: Main App               │ │
│  │  - Next.js + Socket.io             │ │
│  │  - Port: 3000                      │ │
│  │  - Auto-deploy from GitHub         │ │
│  └────────────────────────────────────┘ │
│                                          │
│  ┌────────────────────────────────────┐ │
│  │  Service 2: Worker                 │ │
│  │  - Background Jobs                 │ │
│  │  - Same repo, different command    │ │
│  └────────────────────────────────────┘ │
│                                          │
│  ┌────────────────────────────────────┐ │
│  │  Plugin: PostgreSQL                │ │
│  │  - Managed database                │ │
│  │  - Auto-backups                    │ │
│  └────────────────────────────────────┘ │
│                                          │
│  ┌────────────────────────────────────┐ │
│  │  Plugin: Redis                     │ │
│  │  - Queue management                │ │
│  │  - Session storage                 │ │
│  └────────────────────────────────────┘ │
│                                          │
└─────────────────────────────────────────┘
```

---

## 🔄 State Management

### Frontend State (Zustand)

```typescript
ChatStore
  ├── sessionId: string
  ├── messages: Message[]
  ├── isTyping: boolean
  ├── currentSearchQuery: SearchQuery
  ├── leads: Lead[]
  ├── isSearching: boolean
  └── searchProgress: number
```

### Backend State (Redis)

```
Session Data
  ├── session:{sessionId}
  │   ├── conversationId
  │   ├── lastActivity
  │   └── metadata
  └── rate-limit:{userId}
      ├── requestCount
      └── windowStart
```

---

## 📊 Performance Optimization

### Caching Strategy

```
Request
    ↓
Check Redis Cache
    ↓
Cache Hit? ──Yes──→ Return Cached Data
    │
    No
    ↓
Query Database
    ↓
Store in Redis
    ↓
Return Data
```

### Database Optimization

```sql
-- Indexes for fast queries
CREATE INDEX idx_leads_email ON leads(person_email);
CREATE INDEX idx_leads_score ON leads(ai_score DESC);
CREATE INDEX idx_search_status ON search_queries(status);
CREATE INDEX idx_conversation_session ON conversations(session_id);
```

---

## 🔍 Monitoring & Logging

### Logging Architecture

```
Application Event
    ↓
Console.log (Development)
    ↓
Railway Logs (Production)
    ↓
Log Aggregation
    ↓
Monitoring Dashboard
```

### Metrics Tracked

- Request count
- Response time
- Error rate
- Job completion time
- Database query time
- API call latency

---

## 🧪 Testing Strategy

### Test Pyramid

```
        ┌─────────┐
        │   E2E   │  (Playwright)
        └─────────┘
      ┌─────────────┐
      │ Integration │  (API Tests)
      └─────────────┘
    ┌─────────────────┐
    │   Unit Tests    │  (Jest/Vitest)
    └─────────────────┘
```

---

## 📈 Scalability Considerations

### Horizontal Scaling

```
Load Balancer
    ↓
┌───────┬───────┬───────┐
│ App 1 │ App 2 │ App 3 │
└───────┴───────┴───────┘
    ↓       ↓       ↓
┌───────────────────────┐
│   Shared Database     │
└───────────────────────┘
```

### Worker Scaling

```
Job Queue (Redis)
    ↓
┌─────────┬─────────┬─────────┐
│Worker 1 │Worker 2 │Worker 3 │
└─────────┴─────────┴─────────┘
```

---

## 🎯 Design Patterns Used

1. **Repository Pattern**: Database access layer
2. **Service Pattern**: Business logic separation
3. **Observer Pattern**: WebSocket events
4. **Queue Pattern**: Background jobs
5. **Singleton Pattern**: Database connections
6. **Factory Pattern**: Component creation

---

## 📚 Technology Stack Summary

### Frontend
- Next.js 15 (React Framework)
- React 19 (UI Library)
- TypeScript (Type Safety)
- Tailwind CSS (Styling)
- Socket.io-client (Real-time)
- Zustand (State Management)

### Backend
- Node.js 18+ (Runtime)
- Express (Server Framework)
- Socket.io (WebSocket)
- Prisma (ORM)
- Bull (Job Queue)

### Database
- PostgreSQL (Primary Database)
- Redis (Cache & Queue)

### External APIs
- OpenAI GPT-4 (AI)
- Hunter.io (Email Verification)
- Apify (Web Scraping)
- Google Custom Search (Discovery)

### DevOps
- Docker (Containerization)
- Railway (Hosting)
- GitHub (Version Control)
- Prisma Migrate (Database Migrations)

---

This architecture is designed for:
- ✅ Scalability
- ✅ Maintainability
- ✅ Real-time performance
- ✅ Reliability
- ✅ Security

**Ready for production deployment!** 🚀
