'use client';

import { Sparkles, CheckCircle2, AlertTriangle, User } from 'lucide-react';
import type { ReactNode } from 'react';
import type { BubbleKind } from '@/lib/types';
import { cn } from '@/lib/utils';

interface ChatBubbleProps {
  kind: BubbleKind;
  children: ReactNode;
  dismissed?: boolean;
  dismissAffordance?: ReactNode;
  caret?: boolean;
  attachment?: ReactNode;
}

const KIND_STYLES: Record<BubbleKind, string> = {
  user: 'bg-ink text-paper border-transparent',
  assistant: 'glass text-ink',
  brand: 'border-brand-purple/40 bg-tint-violet text-ink shadow-sm',
  success: 'border-brand-green/30 bg-tint-green text-ink',
  warn: 'border-amber-400/40 bg-amber-50 text-ink',
};

export function ChatBubble({
  kind,
  children,
  dismissed,
  dismissAffordance,
  caret,
  attachment,
}: ChatBubbleProps) {
  const isUser = kind === 'user';

  return (
    <div
      className={cn(
        'group flex w-full animate-fade-in',
        isUser ? 'justify-end' : 'justify-start',
      )}
    >
      <div
        className={cn(
          'relative max-w-[760px] rounded-2xl border px-5 py-4 text-[15px] leading-[1.55]',
          KIND_STYLES[kind],
          isUser ? 'rounded-br-md' : 'rounded-bl-md',
          dismissed && 'opacity-50 saturate-50',
        )}
      >
        {!isUser && (kind === 'brand' || kind === 'success' || kind === 'warn') && (
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em]">
            {kind === 'brand' && (
              <>
                <Sparkles size={12} className="text-brand-purple" />
                <span className="text-brand-purple">Skill Genome</span>
              </>
            )}
            {kind === 'success' && (
              <>
                <CheckCircle2 size={12} className="text-brand-green" />
                <span className="text-brand-green">Skill</span>
              </>
            )}
            {kind === 'warn' && (
              <>
                <AlertTriangle size={12} className="text-amber-600" />
                <span className="text-amber-700">Heads up</span>
              </>
            )}
          </div>
        )}

        {isUser && (
          <div className="absolute -left-9 top-1.5 hidden h-7 w-7 items-center justify-center rounded-full bg-brand-orange/15 text-brand-orange md:flex">
            <User size={14} />
          </div>
        )}

        <div className={cn('whitespace-pre-wrap break-words', kind === 'user' && 'text-[15px]')}>
          {children}
          {caret && <span className="caret align-text-bottom" aria-hidden />}
        </div>

        {attachment && <div className="mt-3">{attachment}</div>}

        {dismissAffordance && (
          <div className="absolute right-2 top-2">{dismissAffordance}</div>
        )}
      </div>
    </div>
  );
}
