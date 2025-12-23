import { Socket, Server } from 'socket.io';
import { prisma } from '@/lib/prisma';
import { structureAgent } from '@/services/ai/structureAgent';
import { scraperQueue } from '@/queues/scraperQueue';

export async function handleChatMessage(
  socket: Socket,
  io: Server,
  data: { sessionId: string; message: string }
) {
  const { sessionId, message } = data;

  try {
    // Get or create conversation
    let conversation = await prisma.conversation.findUnique({
      where: { sessionId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
          take: 20, // Last 20 messages for context
        },
      },
    });

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          sessionId,
          status: 'active',
        },
        include: {
          messages: true,
        },
      });
    }

    // Save user message
    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: 'user',
        content: message,
      },
    });

    // Process with Structure Agent
    const agentResponse = await structureAgent.process({
      message,
      history: conversation.messages,
      context: conversation.metadata as any,
    });

    // Save assistant message
    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: 'assistant',
        content: agentResponse.replyMessage,
        metadata: agentResponse as any,
      },
    });

    // Update conversation metadata
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: {
        metadata: {
          serviceKeywords: agentResponse.serviceKeywords,
          targetIndustries: agentResponse.targetIndustries,
          targetLocations: agentResponse.targetLocations,
          companySize: agentResponse.companySize,
          numberOfLeads: agentResponse.numberOfLeads,
        },
      },
    });

    // Send response to client
    socket.emit('chat:response', {
      reply: agentResponse.replyMessage,
      status: agentResponse.status,
      fields: agentResponse,
    });

    // If ready to search, create search query and start job
    if (agentResponse.status === 'start-google-search') {
      const searchQuery = await prisma.searchQuery.create({
        data: {
          conversationId: conversation.id,
          serviceKeywords: agentResponse.serviceKeywords || [],
          targetIndustries: agentResponse.targetIndustries || [],
          targetLocations: agentResponse.targetLocations || [],
          companySize: agentResponse.companySize,
          numberOfLeads: agentResponse.numberOfLeads,
          status: 'pending',
          googleSearchQuery: `${agentResponse.serviceKeywords?.join(' ')} ${agentResponse.targetIndustries?.join(' ')} ${agentResponse.targetLocations?.join(' ')}`,
        },
      });

      // Add job to queue
      const job = await scraperQueue.add('scrape-leads', {
        searchQueryId: searchQuery.id,
        sessionId,
        fields: {
          serviceKeywords: agentResponse.serviceKeywords,
          targetIndustries: agentResponse.targetIndustries,
          targetLocations: agentResponse.targetLocations,
          companySize: agentResponse.companySize,
          numberOfLeads: agentResponse.numberOfLeads,
        },
      });

      // Notify client that search started
      io.to(sessionId).emit('search:started', {
        searchQueryId: searchQuery.id,
        jobId: job.id,
      });
    }
  } catch (error) {
    console.error('Error in handleChatMessage:', error);
    socket.emit('error', {
      message: 'Failed to process your message. Please try again.',
    });
  }
}
