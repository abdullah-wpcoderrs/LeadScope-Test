'use client';

import { useEffect, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useChatStore } from '@/store/chatStore';
import toast from 'react-hot-toast';
import type {
  ChatResponseEvent,
  SearchStartedEvent,
  SearchProgressEvent,
  SearchCompletedEvent,
  SearchFailedEvent,
} from '@/types';

let socket: Socket | null = null;

export function useSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const {
    sessionId,
    addMessage,
    setIsTyping,
    setCurrentSearchQuery,
    addLead,
    setIsSearching,
    setSearchProgress,
  } = useChatStore();

  useEffect(() => {
    if (!sessionId) return;

    // Initialize socket connection
    const socketUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3000';
    socket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socket.on('connect', () => {
      console.log('Socket connected');
      setIsConnected(true);
      socket?.emit('join', { sessionId });
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
      setIsConnected(false);
    });

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      setIsConnected(false);
    });

    // Chat events
    socket.on('chat:response', (data: ChatResponseEvent) => {
      setIsTyping(false);
      addMessage({
        id: `msg_${Date.now()}`,
        conversationId: sessionId,
        role: 'assistant',
        content: data.reply,
        metadata: data.fields,
        createdAt: new Date(),
      });
    });

    // Search events
    socket.on('search:started', (data: SearchStartedEvent) => {
      setIsSearching(true);
      setSearchProgress(0);
      toast.success('Search started! Finding leads...');
    });

    socket.on('search:progress', (data: SearchProgressEvent) => {
      setSearchProgress(data.progress);
      if (data.lead) {
        addLead(data.lead as any);
      }
    });

    socket.on('search:completed', (data: SearchCompletedEvent) => {
      setIsSearching(false);
      setSearchProgress(100);
      toast.success(`Search completed! Found ${data.totalLeads} leads.`);
    });

    socket.on('search:failed', (data: SearchFailedEvent) => {
      setIsSearching(false);
      setSearchProgress(0);
      toast.error(`Search failed: ${data.error}`);
    });

    return () => {
      socket?.disconnect();
      socket = null;
    };
  }, [sessionId, addMessage, setIsTyping, setCurrentSearchQuery, addLead, setIsSearching, setSearchProgress]);

  const sendMessage = useCallback(
    async (message: string) => {
      if (!socket || !sessionId) {
        throw new Error('Socket not connected');
      }

      // Add user message to UI
      addMessage({
        id: `msg_${Date.now()}`,
        conversationId: sessionId,
        role: 'user',
        content: message,
        createdAt: new Date(),
      });

      // Show typing indicator
      setIsTyping(true);

      // Send message to server
      socket.emit('chat:message', {
        sessionId,
        message,
      });
    },
    [socket, sessionId, addMessage, setIsTyping]
  );

  return {
    socket,
    isConnected,
    sendMessage,
  };
}
