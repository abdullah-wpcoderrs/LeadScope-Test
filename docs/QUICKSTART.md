# ⚡ SCope Quick Start Guide

Get SCope running locally in 5 minutes!

## 🚀 Quick Setup

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd scope
npm install
```

### 2. Environment Setup

```bash
cp .env.example .env
```

Edit `.env` with your API keys:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/scope"
REDIS_URL="redis://localhost:6379"
OPENAI_API_KEY="sk-..."
HUNTER_API_KEY="your_key"
APIFY_API_TOKEN="apify_api_..."
```

### 3. Database Setup

```bash
# Start PostgreSQL (if using Docker)
docker run --name scope-postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres

# Start Redis (if using Docker)
docker run --name scope-redis -p 6379:6379 -d redis

# Run migrations
npx prisma generate
npx prisma db push
```

### 4. Start Development

**Terminal 1** - Main App:
```bash
npm run dev
```

**Terminal 2** - Worker:
```bash
npm run worker
```

### 5. Open Browser

Visit [http://localhost:3000](http://localhost:3000)

## 🎯 Test the App

1. **Start a conversation**:
   ```
   "I want CEOs in Oil & Energy companies in Nigeria"
   ```

2. **Provide missing details** when asked:
   - Company size: "200+ employees"
   - Number of leads: "500"

3. **Confirm** with "YES"

4. **Watch leads appear** in real-time!

## 🔧 Common Commands

```bash
# Development
npm run dev              # Start Next.js dev server
npm run worker           # Start background worker

# Database
npm run db:studio        # Open Prisma Studio
npm run db:migrate       # Create migration
npm run db:push          # Push schema changes

# Production
npm run build            # Build for production
npm run start            # Start production server

# Linting
npm run lint             # Run ESLint
```

## 📁 Project Structure

```
scope/
├── src/
│   ├── app/                 # Next.js 15 App Router
│   │   ├── page.tsx         # Home page
│   │   ├── layout.tsx       # Root layout
│   │   └── globals.css      # Global styles
│   ├── components/
│   │   ├── chat/            # Chat interface components
│   │   └── layout/          # Layout components
│   ├── hooks/
│   │   └── useSocket.ts     # WebSocket hook
│   ├── lib/
│   │   ├── prisma.ts        # Prisma client
│   │   ├── redis.ts         # Redis client
│   │   └── utils.ts         # Utility functions
│   ├── server/
│   │   └── handlers/        # Socket.io handlers
│   ├── services/
│   │   └── ai/              # AI services
│   ├── store/
│   │   └── chatStore.ts     # Zustand state
│   ├── types/
│   │   └── index.ts         # TypeScript types
│   └── worker/
│       └── index.js         # Background worker
├── prisma/
│   └── schema.prisma        # Database schema
├── server.js                # Custom Next.js server
└── package.json
```

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Kill process on port 3000
npx kill-port 3000

# Or use different port
PORT=3001 npm run dev
```

### Database Connection Error

```bash
# Check PostgreSQL is running
docker ps | grep postgres

# Restart PostgreSQL
docker restart scope-postgres

# Verify connection
npx prisma db push
```

### Redis Connection Error

```bash
# Check Redis is running
docker ps | grep redis

# Restart Redis
docker restart scope-redis

# Test connection
redis-cli ping
```

### Worker Not Processing

```bash
# Check worker logs
npm run worker

# Clear Redis queue
redis-cli FLUSHALL
```

### Build Errors

```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Regenerate Prisma
npx prisma generate
```

## 📚 Next Steps

1. **Read the full README**: [README.md](./README.md)
2. **Deploy to Railway**: [DEPLOYMENT.md](./DEPLOYMENT.md)
3. **Customize the UI**: Edit components in `src/components/`
4. **Add real APIs**: Replace mock functions in `src/worker/index.js`
5. **Add authentication**: Implement NextAuth.js

## 🎨 Customization

### Change Theme Colors

Edit `tailwind.config.js`:
```js
theme: {
  extend: {
    colors: {
      primary: 'your-color',
    },
  },
}
```

### Modify AI Prompts

Edit `src/services/ai/structureAgent.ts`:
```typescript
const SYSTEM_PROMPT = `Your custom prompt...`;
```

### Add New Lead Fields

1. Update Prisma schema: `prisma/schema.prisma`
2. Run migration: `npx prisma migrate dev`
3. Update TypeScript types: `src/types/index.ts`
4. Update UI components: `src/components/chat/LeadCard.tsx`

## 💡 Tips

- **Use Prisma Studio** to view database: `npm run db:studio`
- **Check logs** in terminal for debugging
- **Test with mock data** before adding real APIs
- **Use TypeScript** for better type safety
- **Follow the code structure** for consistency

## 🤝 Need Help?

- Check [README.md](./README.md) for detailed docs
- See [DEPLOYMENT.md](./DEPLOYMENT.md) for Railway setup
- Open an issue on GitHub
- Join our Discord community

---

Happy coding! 🎉
