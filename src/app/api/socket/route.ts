import { NextRequest } from 'next/server';

export async function GET(req: NextRequest) {
  // Socket.io will be initialized in server.js
  // This route is just for Next.js routing compatibility
  return new Response('Socket.io server running', { status: 200 });
}
