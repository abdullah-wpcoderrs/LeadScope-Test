import { create } from 'zustand';
import { Message, SearchQuery, Lead } from '@/types';

interface ChatState {
  sessionId: string | null;
  messages: Message[];
  isTyping: boolean;
  currentSearchQuery: SearchQuery | null;
  leads: Lead[];
  isSearching: boolean;
  searchProgress: number;
  
  // Actions
  setSessionId: (id: string) => void;
  addMessage: (message: Message) => void;
  setMessages: (messages: Message[]) => void;
  setIsTyping: (isTyping: boolean) => void;
  setCurrentSearchQuery: (query: SearchQuery | null) => void;
  setLeads: (leads: Lead[]) => void;
  addLead: (lead: Lead) => void;
  setIsSearching: (isSearching: boolean) => void;
  setSearchProgress: (progress: number) => void;
  reset: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  sessionId: null,
  messages: [],
  isTyping: false,
  currentSearchQuery: null,
  leads: [],
  isSearching: false,
  searchProgress: 0,
  
  setSessionId: (id) => set({ sessionId: id }),
  
  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),
  
  setMessages: (messages) => set({ messages }),
  
  setIsTyping: (isTyping) => set({ isTyping }),
  
  setCurrentSearchQuery: (query) => set({ currentSearchQuery: query }),
  
  setLeads: (leads) => set({ leads }),
  
  addLead: (lead) =>
    set((state) => ({
      leads: [...state.leads, lead],
    })),
  
  setIsSearching: (isSearching) => set({ isSearching }),
  
  setSearchProgress: (progress) => set({ searchProgress: progress }),
  
  reset: () =>
    set({
      messages: [],
      isTyping: false,
      currentSearchQuery: null,
      leads: [],
      isSearching: false,
      searchProgress: 0,
    }),
}));
