# SCope - AI-Powered Lead Generation Platform

SCope is a modern, ChatGPT-like web application for intelligent lead generation. Built with Next.js 15, it uses AI to help users find and qualify targeted B2B leads.

## 🚀 Features

- **ChatGPT-like Interface**: Conversational AI for natural lead requests
- **Real-time Updates**: WebSocket-powered live progress tracking
- **AI-Powered Scoring**: Intelligent lead qualification and ranking
- **Email Verification**: Integrated Hunter.io validation
- **LinkedIn Scraping**: Apollo/Apify integration for profile data
- **Export Capabilities**: Download leads as CSV/Excel
- **PostgreSQL Database**: Full data ownership and control

## 🏗️ Architecture

```
Frontend (Next.js 15)
    ↓
Backend API (Express + Socket.io)
    ↓
Worker Service (Bull Queue)
    ↓
PostgreSQL + Redis (Railway)
```

## 📦 Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express, Socket.io
- **Database**: PostgreSQL (Prisma ORM)
- **Queue**: Redis + Bull
- **AI**: OpenAI GPT-4
- **Deployment**: Railway

## 🛠️ Setup

### Prerequisites

- Node.js 18+
- PostgreSQL
- Redis
- OpenAI API key
- Hunter.io API key
- Apify API token

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd scope
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your API keys
```

4. Set up the database:
```bash
npx prisma generate
npx prisma db push
```

5. Run development servers:

Terminal 1 - Next.js app:
```bash
npm run dev
```

Terminal 2 - Worker:
```bash
npm run worker
```

6. Open [http://localhost:3000](http://localhost:3000)

## 🚢 Deployment to Railway

### Step 1: Create Railway Project

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize project
railway init
```

### Step 2: Add Services

```bash
# Add PostgreSQL
railway add postgresql

# Add Redis
railway add redis
```

### Step 3: Set Environment Variables

In Railway dashboard, add:
- `OPENAI_API_KEY`
- `HUNTER_API_KEY`
- `APIFY_API_TOKEN`
- `GOOGLE_API_KEY`
- `GOOGLE_CSE_ID`
- `NEXT_PUBLIC_APP_URL` (your Railway URL)
- `NEXT_PUBLIC_WS_URL` (your Railway URL)

### Step 4: Deploy

```bash
# Deploy main app
railway up

# Run migrations
railway run npx prisma migrate deploy
```

### Step 5: Deploy Worker (Separate Service)

1. Create new service in Railway dashboard
2. Connect same GitHub repo
3. Set build command: `npm install`
4. Set start command: `npm run worker`
5. Add same environment variables

## 📝 Usage

1. **Start a Conversation**: Type your lead requirements
   - Example: "I want CEOs in Oil & Energy companies in Nigeria"

2. **Provide Details**: The AI will ask for missing information
   - Job titles
   - Industries
   - Locations
   - Company size
   - Number of leads

3. **Confirm Search**: Review and confirm your criteria

4. **View Results**: Leads appear in real-time as they're found

5. **Export Data**: Download leads as CSV

## 🔧 Configuration

### Concurrency Settings

Edit `.env`:
```env
MAX_CONCURRENT_JOBS=10
MAX_JOBS_PER_USER=2
SCRAPER_BATCH_SIZE=10
```

### Rate Limiting

```env
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=20
```

## 🧪 Development

### Database Management

```bash
# Open Prisma Studio
npm run db:studio

# Create migration
npm run db:migrate

# Reset database
npx prisma migrate reset
```

### Testing Worker

```bash
# Run worker in development
npm run worker
```

## 📊 Database Schema

- **users**: User accounts (optional)
- **conversations**: Chat sessions
- **messages**: Chat history
- **search_queries**: Lead search requests
- **leads**: Generated leads with AI scoring
- **jobs**: Background job tracking

## 🔌 API Integration

### OpenAI (Structure Agent)
- Extracts lead requirements from natural language
- Validates and structures user input

### Hunter.io (Email Verification)
- Verifies email deliverability
- Provides confidence scores

### Apify (LinkedIn Scraping)
- Scrapes LinkedIn profiles
- Extracts company data

### Google Custom Search
- Finds LinkedIn profiles
- Generates initial lead list

## 🐛 Troubleshooting

### Socket.io Connection Issues
- Check `NEXT_PUBLIC_WS_URL` matches your deployment URL
- Ensure WebSocket is enabled on Railway

### Database Connection
- Verify `DATABASE_URL` is set correctly
- Run `npx prisma generate` after schema changes

### Worker Not Processing
- Check Redis connection
- Verify worker service is running
- Check logs: `railway logs --service worker`

## 📈 Scaling

### Horizontal Scaling
- Add more worker replicas in Railway
- Increase `MAX_CONCURRENT_JOBS`

### Database Optimization
- Add indexes for frequently queried fields
- Use connection pooling

### Caching
- Implement Redis caching for API responses
- Cache AI responses for common queries

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- OpenAI for GPT-4 API
- Hunter.io for email verification
- Apify for LinkedIn scraping
- Railway for hosting

## 📞 Support

For issues and questions:
- GitHub Issues: [your-repo-url]/issues
- Email: support@scope.com

---

Built with ❤️ using Next.js 15 and AI
