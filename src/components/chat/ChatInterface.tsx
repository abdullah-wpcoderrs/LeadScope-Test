'use client';

import { useEffect, useState } from 'react';
import { useChatStore } from '@/store/chatStore';
import { generateSessionId } from '@/lib/utils';
import MessageList from './MessageList';
import InputBox from './InputBox';
import LeadsPanel from './LeadsPanel';
import { useSocket } from '@/hooks/useSocket';

export default function ChatInterface() {
  const { sessionId, setSessionId, messages, leads, isSearching } = useChatStore();
  const [showLeads, setShowLeads] = useState(false);
  const socket = useSocket();

  useEffect(() => {
    // Generate session ID on mount
    if (!sessionId) {
      const newSessionId = generateSessionId();
      setSessionId(newSessionId);
    }
  }, [sessionId, setSessionId]);

  useEffect(() => {
    // Show leads panel when search completes
    if (leads.length > 0) {
      setShowLeads(true);
    }
  }, [leads]);

  return (
    <div className="flex-1 flex w-full">
      {/* Chat Section */}
      <div className={`flex-1 flex flex-col transition-all duration-300 ${showLeads ? 'lg:w-1/2' : 'w-full'}`}>
        <div className="flex-1 overflow-hidden flex flex-col max-w-4xl mx-auto w-full">
          {/* Welcome Message */}
          {messages.length === 0 && (
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="text-center max-w-2xl">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <svg
                    className="w-8 h-8 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                </div>
                <h2 className="text-3xl font-bold mb-4">Welcome to SCope</h2>
                <p className="text-muted-foreground text-lg mb-8">
                  Your AI-powered lead generation assistant. Tell me what kind of leads you're looking for,
                  and I'll help you find them.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                  <div className="p-4 border rounded-lg hover:border-primary transition-colors cursor-pointer">
                    <h3 className="font-semibold mb-2">🎯 Target by Role</h3>
                    <p className="text-sm text-muted-foreground">
                      "Find CEOs in Oil & Energy companies"
                    </p>
                  </div>
                  <div className="p-4 border rounded-lg hover:border-primary transition-colors cursor-pointer">
                    <h3 className="font-semibold mb-2">🌍 Filter by Location</h3>
                    <p className="text-sm text-muted-foreground">
                      "CTOs in Nigeria with 200+ employees"
                    </p>
                  </div>
                  <div className="p-4 border rounded-lg hover:border-primary transition-colors cursor-pointer">
                    <h3 className="font-semibold mb-2">🏢 Industry Focus</h3>
                    <p className="text-sm text-muted-foreground">
                      "HR Directors in Financial Services"
                    </p>
                  </div>
                  <div className="p-4 border rounded-lg hover:border-primary transition-colors cursor-pointer">
                    <h3 className="font-semibold mb-2">📊 Company Size</h3>
                    <p className="text-sm text-muted-foreground">
                      "CFOs at companies with 500+ employees"
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Messages */}
          {messages.length > 0 && (
            <MessageList messages={messages} />
          )}

          {/* Input */}
          <InputBox />
        </div>
      </div>

      {/* Leads Panel */}
      {showLeads && (
        <LeadsPanel
          leads={leads}
          isSearching={isSearching}
          onClose={() => setShowLeads(false)}
        />
      )}
    </div>
  );
}
