import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { handleChatMessage } from './handlers/chatHandler';

export function initializeSocket(httpServer: HTTPServer) {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
    },
    transports: ['websocket', 'polling'],
  });

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.on('join', ({ sessionId }) => {
      socket.join(sessionId);
      console.log(`Client ${socket.id} joined session ${sessionId}`);
    });

    socket.on('chat:message', async (data) => {
      try {
        await handleChatMessage(socket, io, data);
      } catch (error) {
        console.error('Error handling chat message:', error);
        socket.emit('error', {
          message: 'Failed to process message',
        });
      }
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  return io;
}
