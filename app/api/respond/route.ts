import { NextResponse } from 'next/server';
import { chunkForStream, streamTextFor } from '@/lib/templates';
import type { SkillTemplate } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface RespondRequest {
  template: SkillTemplate;
  /** Optional deck fixture slug — only meaningful when template === 'slide-builder'. */
  deckSlug?: string;
  /** ms gap between chunks. Defaults to 28 ms. */
  chunkGapMs?: number;
}

const VALID_TEMPLATES: ReadonlySet<SkillTemplate> = new Set([
  'slide-builder',
  'email-polisher',
  'code-reviewer',
]);

export async function POST(req: Request) {
  let body: RespondRequest;
  try {
    body = (await req.json()) as RespondRequest;
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  if (!VALID_TEMPLATES.has(body.template)) {
    return NextResponse.json({ error: 'invalid_template' }, { status: 400 });
  }

  const text = streamTextFor(body.template, body.deckSlug);
  const chunks = chunkForStream(text);
  const gap = clamp(body.chunkGapMs ?? 28, 5, 200);

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for (const chunk of chunks) {
          controller.enqueue(encoder.encode(chunk));
          await sleep(gap);
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Accel-Buffering': 'no',
    },
  });
}

function sleep(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}
