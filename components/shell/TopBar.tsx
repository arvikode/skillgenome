'use client';

import { Plus, Sparkles } from 'lucide-react';
import { useChat } from '@/lib/store';
import { cn } from '@/lib/utils';

export function TopBar() {
  const reset = useChat((s) => s.reset);
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line/70 bg-white/80 px-5 py-3 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <span className="font-serif text-[20px] font-semibold tracking-tight text-ink">
          Anthropic
        </span>
        <span className="text-mute">·</span>
        <span className="text-sm font-medium text-ink-2">Claude</span>
      </div>

      <div className="flex items-center gap-3">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border border-brand-purple/30',
            'bg-tint-violet px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-brand-purple',
          )}
        >
          <Sparkles size={12} strokeWidth={2.5} />
          Skill Genome
          <span className="ml-1 rounded bg-brand-purple/15 px-1.5 py-px text-[9px] font-bold tracking-[0.16em]">
            BETA
          </span>
        </span>

        <button
          type="button"
          onClick={reset}
          className={cn(
            'focus-ring inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-sm font-semibold text-ink-2',
            'transition hover:border-brand-orange/60 hover:text-brand-orange',
          )}
          aria-label="Start a new chat"
        >
          <Plus size={14} strokeWidth={2.5} />
          New chat
        </button>
      </div>
    </header>
  );
}
