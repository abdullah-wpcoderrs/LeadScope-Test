# 🚀 Getting Started with SCope

Welcome to SCope! This guide will help you understand and run the application.

## 📖 What is SCope?

SCope is an AI-powered lead generation platform that uses a ChatGPT-like interface to help you find and qualify B2B leads. Simply describe who you're looking for in natural language, and SCope will:

1. **Understand** your requirements using AI
2. **Search** for matching leads across LinkedIn
3. **Verify** email addresses
4. **Score** leads with AI-powered intelligence
5. **Deliver** results in real-time

## 🎯 Quick Navigation

- **New to the project?** → Start with [QUICKSTART.md](./QUICKSTART.md)
- **Ready to deploy?** → See [DEPLOYMENT.md](./DEPLOYMENT.md)
- **Want details?** → Read [README.md](./README.md)
- **Project overview?** → Check [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)

## 🏃 Quick Start (5 Minutes)

### Prerequisites
- Node.js 18+
- PostgreSQL
- Redis
- OpenAI API key

### Installation

```bash
# 1. Clone and install
git clone <your-repo>
cd scope
npm install

# 2. Setup environment
cp .env.example .env
# Edit .env with your API keys

# 3. Setup database
npx prisma generate
npx prisma db push

# 4. Start development (2 terminals)
npm run dev      # Terminal 1: Main app
npm run worker   # Terminal 2: Background worker

# 5. Open http://localhost:3000
```

## 💬 How to Use

### Example Conversation

**You**: "I want CEOs in Oil & Energy companies in Nigeria"

**SCope**: "Great! I can find CEOs in Oil & Energy companies in Nigeria. What minimum company size are you targeting?"

**You**: "200+ employees and I need 500 leads"

**SCope**: "Perfect! Here's your summary:
- Job Title: CEO
- Industry: Oil & Energy
- Location: Nigeria
- Company Size: 200+ employees
- Number of Leads: 500

Shall I proceed? Reply YES to confirm."

**You**: "YES"

**SCope**: "🔍 Searching... [Progress bar shows real-time updates]"

### Result

Leads appear in real-time with:
- Contact information
- AI score (0-100)
- Email verification status
- Service recommendations
- Export to CSV option

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────┐
│         User's Browser                   │
│  (React + Socket.io Client)             │
└─────────────────┬───────────────────────┘
                  │ WebSocket
┌─────────────────▼───────────────────────┐
│      Next.js Server + Socket.io         │
│  - Handles chat messages                │
│  - Manages WebSocket connections        │
│  - Creates background jobs              │
└─────────────────┬───────────────────────┘
                  │ Bull Queue
┌─────────────────▼───────────────────────┐
│         Worker Service                   │
│  - Scrapes LinkedIn profiles            │
│  - Verifies emails                      │
│  - Enriches with AI                     │
│  - Saves to database                    │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│    PostgreSQL + Redis                   │
│  - Stores conversations & leads         │
│  - Manages job queue                    │
└─────────────────────────────────────────┘
```

## 📂 Key Files to Know

### Frontend
- `src/app/page.tsx` - Home page
- `src/components/chat/ChatInterface.tsx` - Main chat UI
- `src/hooks/useSocket.ts` - WebSocket connection
- `src/store/chatStore.ts` - State management

### Backend
- `server.js` - Custom Next.js server with Socket.io
- `src/server/handlers/chatHandler.ts` - Message processing
- `src/services/ai/structureAgent.ts` - AI agent logic
- `src/worker/index.js` - Background job processor

### Database
- `prisma/schema.prisma` - Database schema
- Tables: conversations, messages, search_queries, leads, jobs

## 🔧 Development Workflow

### 1. Make Changes
Edit files in `src/` directory

### 2. Test Locally
```bash
npm run dev      # Auto-reloads on changes
npm run worker   # Restart manually after changes
```

### 3. Check Database
```bash
npm run db:studio  # Opens Prisma Studio
```

### 4. Deploy
```bash
git push origin main  # Railway auto-deploys
```

## 🎨 Customization Guide

### Change Colors
Edit `tailwind.config.js`:
```js
colors: {
  primary: '#your-color',
}
```

### Modify AI Behavior
Edit `src/services/ai/structureAgent.ts`:
```typescript
const SYSTEM_PROMPT = `Your custom instructions...`;
```

### Add New Lead Fields
1. Update `prisma/schema.prisma`
2. Run `npx prisma migrate dev`
3. Update `src/types/index.ts`
4. Update UI components

### Change Scraping Logic
Edit `src/worker/index.js`:
```javascript
// Replace mock functions with real API calls
async function mockApolloScraping() {
  // Your implementation
}
```

## 🐛 Common Issues & Solutions

### "Port 3000 already in use"
```bash
npx kill-port 3000
# or
PORT=3001 npm run dev
```

### "Cannot connect to database"
```bash
# Check PostgreSQL is running
docker ps | grep postgres

# Verify connection string
echo $DATABASE_URL
```

### "Worker not processing jobs"
```bash
# Check Redis is running
redis-cli ping

# Restart worker
npm run worker
```

### "Socket.io connection failed"
- Check `NEXT_PUBLIC_WS_URL` in `.env`
- Ensure it matches your server URL
- Check browser console for errors

## 📊 Understanding the Data Flow

### 1. User Message
```
User types → Frontend → Socket.io → Backend Handler
```

### 2. AI Processing
```
Backend → OpenAI API → Extract fields → Save to DB
```

### 3. Job Creation
```
All fields collected → Create SearchQuery → Add to Bull Queue
```

### 4. Background Processing
```
Worker picks job → Scrape → Verify → Enrich → Save leads
```

### 5. Real-time Updates
```
Worker → Socket.io → Frontend → UI updates
```

## 🔐 Security Checklist

- [ ] Never commit `.env` files
- [ ] Use environment variables for secrets
- [ ] Enable CORS only for your domain
- [ ] Implement rate limiting
- [ ] Validate all user inputs
- [ ] Use HTTPS in production
- [ ] Rotate API keys regularly
- [ ] Monitor API usage

## 📈 Performance Tips

### Database
- Add indexes for frequently queried fields
- Use connection pooling
- Regular backups

### Caching
- Cache AI responses in Redis
- Cache API results
- Use CDN for static assets

### Scaling
- Add more worker replicas
- Increase database resources
- Use load balancing

## 🧪 Testing

### Manual Testing
1. Start conversation
2. Provide various inputs
3. Confirm search
4. Verify leads appear
5. Test export functionality

### Automated Testing (Future)
```bash
npm run test        # Unit tests
npm run test:e2e    # End-to-end tests
npm run test:load   # Load testing
```

## 📚 Learning Resources

### Next.js 15
- [Official Docs](https://nextjs.org/docs)
- [App Router Guide](https://nextjs.org/docs/app)

### Socket.io
- [Documentation](https://socket.io/docs/v4/)
- [Client API](https://socket.io/docs/v4/client-api/)

### Prisma
- [Getting Started](https://www.prisma.io/docs/getting-started)
- [Schema Reference](https://www.prisma.io/docs/reference/api-reference/prisma-schema-reference)

### Bull Queue
- [Guide](https://github.com/OptimalBits/bull/blob/develop/REFERENCE.md)
- [Patterns](https://github.com/OptimalBits/bull/blob/develop/PATTERNS.md)

## 🤝 Contributing

### Code Style
- Use TypeScript for type safety
- Follow existing patterns
- Add comments for complex logic
- Keep functions small and focused

### Git Workflow
```bash
git checkout -b feature/your-feature
# Make changes
git commit -m "Add: your feature"
git push origin feature/your-feature
# Create Pull Request
```

### Before Submitting
- [ ] Code runs without errors
- [ ] TypeScript types are correct
- [ ] No console errors
- [ ] Tested locally
- [ ] Documentation updated

## 🎯 Next Steps

### For Developers
1. ✅ Complete local setup
2. ✅ Understand architecture
3. ✅ Make a small change
4. ✅ Deploy to Railway
5. ✅ Add real API integrations

### For Product
1. ✅ Test user flow
2. ✅ Gather feedback
3. ✅ Plan features
4. ✅ Design improvements
5. ✅ Launch to users

## 💡 Pro Tips

- Use Prisma Studio to inspect data
- Check browser console for errors
- Monitor Railway logs for issues
- Test with different inputs
- Keep API keys secure
- Document your changes
- Ask for help when stuck

## 📞 Get Help

- **Documentation**: Check other .md files
- **Issues**: GitHub Issues
- **Community**: Discord/Slack
- **Email**: support@scope.com

## ✨ Success Checklist

- [ ] Local development working
- [ ] Database connected
- [ ] Worker processing jobs
- [ ] Chat interface responsive
- [ ] Leads appearing in real-time
- [ ] Export working
- [ ] Deployed to Railway
- [ ] Custom domain configured
- [ ] Monitoring set up
- [ ] Team onboarded

---

## 🎉 You're Ready!

You now have everything you need to:
- Run SCope locally
- Understand the architecture
- Make customizations
- Deploy to production
- Scale the application

**Happy building!** 🚀

---

**Quick Links:**
- [Quick Start](./QUICKSTART.md) - Get running in 5 minutes
- [Deployment](./DEPLOYMENT.md) - Deploy to Railway
- [Full README](./README.md) - Complete documentation
- [Project Summary](./PROJECT_SUMMARY.md) - Technical overview
