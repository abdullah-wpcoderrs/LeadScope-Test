const Queue = require('bull');
const { PrismaClient } = require('@prisma/client');
const { Server } = require('socket.io');
const http = require('http');

// Import real services
const googleSearchService = require('../services/scraping/googleSearchService');
const apifyService = require('../services/scraping/apifyService');
const hunterService = require('../services/verification/hunterService');
const enrichmentService = require('../services/ai/enrichmentService');

const prisma = new PrismaClient();

// Create Socket.io server for worker
const httpServer = http.createServer();
const io = new Server(httpServer, {
  cors: {
    origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

httpServer.listen(3001, () => {
  console.log('Worker Socket.io server listening on port 3001');
});

// Initialize queue
const scraperQueue = new Queue('scraper', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
  },
});

// Process scraping jobs
scraperQueue.process('scrape-leads', async (job) => {
  const { searchQueryId, sessionId, fields } = job.data;

  console.log(`Processing job ${job.id} for search query ${searchQueryId}`);

  try {
    // Update search query status
    await prisma.searchQuery.update({
      where: { id: searchQueryId },
      data: { status: 'processing' },
    });

    // Step 1: Google Custom Search (10%)
    job.progress(10);
    io.to(sessionId).emit('search:progress', {
      searchQueryId,
      progress: 10,
      message: 'Searching Google for LinkedIn profiles...',
    });

    console.log('Step 1: Starting Google Custom Search...');
    const linkedinUrls = await googleSearchService.search(fields);
    console.log(`Found ${linkedinUrls.length} LinkedIn URLs`);
    
    if (linkedinUrls.length === 0) {
      throw new Error('No LinkedIn profiles found for the given criteria');
    }
    
    // Step 2: Apollo/Apify Scraping (30-60%)
    job.progress(30);
    io.to(sessionId).emit('search:progress', {
      searchQueryId,
      progress: 30,
      message: `Found ${linkedinUrls.length} profiles. Scraping data...`,
    });

    console.log('Step 2: Starting Apify scraping...');
    const rawLeads = await apifyService.scrapeProfiles(linkedinUrls, (progress) => {
      const currentProgress = 30 + (progress * 0.3);
      job.progress(currentProgress);
      io.to(sessionId).emit('search:progress', {
        searchQueryId,
        progress: currentProgress,
        message: `Scraping profiles... ${Math.round(progress)}%`,
      });
    });
    console.log(`Scraped ${rawLeads.length} profiles`);

    // Step 3: Email Verification (60-80%)
    job.progress(60);
    io.to(sessionId).emit('search:progress', {
      searchQueryId,
      progress: 60,
      message: 'Verifying email addresses...',
    });

    console.log('Step 3: Starting email verification...');
    const verifiedLeads = await hunterService.verifyEmails(rawLeads, (progress) => {
      const currentProgress = 60 + (progress * 0.2);
      job.progress(currentProgress);
      io.to(sessionId).emit('search:progress', {
        searchQueryId,
        progress: currentProgress,
        message: `Verifying emails... ${Math.round(progress)}%`,
      });
    });
    console.log(`Verified ${verifiedLeads.length} emails`);

    // Step 4: AI Enrichment (80-95%)
    job.progress(80);
    io.to(sessionId).emit('search:progress', {
      searchQueryId,
      progress: 80,
      message: 'Enriching leads with AI scoring...',
    });

    console.log('Step 4: Starting AI enrichment...');
    const enrichedLeads = await enrichmentService.enrichLeads(verifiedLeads, (progress) => {
      const currentProgress = 80 + (progress * 0.15);
      job.progress(currentProgress);
      io.to(sessionId).emit('search:progress', {
        searchQueryId,
        progress: currentProgress,
        message: `AI enrichment... ${Math.round(progress)}%`,
      });
    });
    console.log(`Enriched ${enrichedLeads.length} leads`);

    // Step 5: Save to database (95-100%)
    job.progress(95);
    io.to(sessionId).emit('search:progress', {
      searchQueryId,
      progress: 95,
      message: 'Saving leads to database...',
    });

    const savedLeads = [];
    for (const lead of enrichedLeads) {
      const saved = await prisma.lead.create({
        data: {
          searchQueryId,
          ...lead,
        },
      });
      savedLeads.push(saved);

      // Emit each lead as it's saved
      io.to(sessionId).emit('search:progress', {
        searchQueryId,
        progress: 95 + ((savedLeads.length / enrichedLeads.length) * 5),
        message: `Saved ${savedLeads.length}/${enrichedLeads.length} leads`,
        lead: saved,
      });
    }

    // Update search query
    await prisma.searchQuery.update({
      where: { id: searchQueryId },
      data: {
        status: 'completed',
        totalLeadsFound: savedLeads.length,
        completedAt: new Date(),
      },
    });

    job.progress(100);
    io.to(sessionId).emit('search:completed', {
      searchQueryId,
      totalLeads: savedLeads.length,
    });

    console.log(`Job ${job.id} completed successfully`);
    return { success: true, leadsFound: savedLeads.length };

  } catch (error) {
    console.error(`Job ${job.id} failed:`, error);

    await prisma.searchQuery.update({
      where: { id: searchQueryId },
      data: {
        status: 'failed',
      },
    });

    io.to(sessionId).emit('search:failed', {
      searchQueryId,
      error: error.message,
    });

    throw error;
  }
});

console.log('Worker started and listening for jobs...');
console.log('Services configured:');
console.log('- Google Custom Search:', process.env.GOOGLE_API_KEY ? '✓' : '✗ (using fallback)');
console.log('- Apify:', process.env.APIFY_API_TOKEN ? '✓' : '✗ (using mock data)');
console.log('- Hunter.io:', process.env.HUNTER_API_KEY ? '✓' : '✗ (using mock verification)');
console.log('- OpenAI:', process.env.OPENAI_API_KEY ? '✓' : '✗ (using basic scoring)');

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing worker...');
  await scraperQueue.close();
  await prisma.$disconnect();
  process.exit(0);
});
