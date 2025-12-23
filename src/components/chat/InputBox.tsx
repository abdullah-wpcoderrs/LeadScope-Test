'use client';

import { useState, KeyboardEvent } from 'react';
import { Send } from 'lucide-react';
import { useChatStore } from '@/store/chatStore';
import { useSocket } from '@/hooks/useSocket';
import toast from 'react-hot-toast';

export default function InputBox() {
  const [input, setInput] = useState('');
  const { sessionId, isTyping } = useChatStore();
  const { sendMessage, isConnected } = useSocket();

  const handleSend = async () => {
    if (!input.trim() || isTyping || !sessionId) return;

    if (!isConnected) {
      toast.error('Not connected to server. Please refresh the page.');
      return;
    }

    const message = input.trim();
    setInput('');

    try {
      await sendMessage(message);
    } catch (error) {
      toast.error('Failed to send message. Please try again.');
      setInput(message); // Restore input on error
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="border-t bg-white p-4">
      <div className="max-w-4xl mx-auto flex gap-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Describe the leads you're looking for..."
          className="flex-1 resize-none rounded-lg border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary min-h-[60px] max-h-[200px]"
          disabled={isTyping}
          rows={1}
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || isTyping || !isConnected}
          className="px-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 font-medium"
        >
          <Send className="w-4 h-4" />
          Send
        </button>
      </div>
      {!isConnected && (
        <p className="text-xs text-destructive text-center mt-2">
          Disconnected from server. Attempting to reconnect...
        </p>
      )}
    </div>
  );
}
