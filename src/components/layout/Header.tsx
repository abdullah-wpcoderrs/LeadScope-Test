'use client';

import { Sparkles } from 'lucide-react';

export default function Header() {
  return (
    <header className="border-b bg-white/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              SCope
            </h1>
            <p className="text-xs text-muted-foreground">AI Lead Generation</p>
          </div>
        </div>
        
        <nav className="flex items-center gap-4">
          <button className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            How it works
          </button>
          <button className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Pricing
          </button>
          <button className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
            Sign In
          </button>
        </nav>
      </div>
    </header>
  );
}
