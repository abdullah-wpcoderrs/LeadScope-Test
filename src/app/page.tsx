import ChatInterface from '@/components/chat/ChatInterface';
import Header from '@/components/layout/Header';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col">
      <Header />
      <div className="flex-1 flex">
        <ChatInterface />
      </div>
    </main>
  );
}
