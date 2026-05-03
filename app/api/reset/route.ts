import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/reset — server-side ack for "+ New chat".
 * The Zustand store is the actual source of truth for session state, so this
 * endpoint is a no-op success today; it exists so we have a hook to wire in
 * server-side metrics, analytics, or persistence later.
 */
export async function POST() {
  return NextResponse.json({ ok: true, reset: new Date().toISOString() });
}
