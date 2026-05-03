'use client';

import { ThumbsDown, ThumbsUp, Pencil } from 'lucide-react';
import { CtaButton } from '@/components/primitives/CtaButton';
import { useChat } from '@/lib/store';
import type { Vote } from '@/lib/types';
import { cn } from '@/lib/utils';

interface CsatBarProps {
  turnId: string;
  voted?: Vote;
}

export function CsatBar({ turnId, voted }: CsatBarProps) {
  const vote = useChat((s) => s.voteCsat);
  const skill = useChat((s) => s.skill);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => vote(turnId, 'up')}
        disabled={!!voted}
        aria-label="Yes, that was helpful"
        className={cn(
          'focus-ring inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition',
          voted === 'up'
            ? 'border-brand-green bg-brand-green text-white shadow-sm'
            : 'border-line bg-white text-ink-2 hover:border-brand-green hover:text-brand-green',
          voted && voted !== 'up' && 'opacity-40',
        )}
      >
        <ThumbsUp size={14} strokeWidth={2.5} />
        Yes
      </button>
      <button
        type="button"
        onClick={() => vote(turnId, 'down')}
        disabled={!!voted}
        aria-label="No, not helpful"
        className={cn(
          'focus-ring inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition',
          voted === 'down'
            ? 'border-brand-red bg-brand-red text-white shadow-sm'
            : 'border-line bg-white text-ink-2 hover:border-brand-red hover:text-brand-red',
          voted && voted !== 'down' && 'opacity-40',
        )}
      >
        <ThumbsDown size={14} strokeWidth={2.5} />
        No
      </button>
      {skill && (
        <CtaButton variant="ghost" aria-label="Edit Skill" disabled title="Edit Skill (MVP: coming soon)">
          <Pencil size={13} strokeWidth={2.5} />
          Edit Skill
        </CtaButton>
      )}
      {voted && (
        <span className="text-xs text-mute">
          Logged{voted === 'up' ? ' — confidence will tick up.' : ' — drift detector will watch this Skill.'}
        </span>
      )}
    </div>
  );
}
