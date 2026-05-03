'use client';

import { ArrowUp } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useChat } from '@/lib/store';
import { cn } from '@/lib/utils';

const PLACEHOLDERS: Record<string, string> = {
  IDLE: 'Try: "make slides for the launch announcement"',
  ACTIVATION_OFFERED: 'Reply, or click Yes / Not now above',
  BUILDING_NAME: 'Type a Skill name, or accept the suggestion',
  BUILDING_REQS: 'One sentence about how you like these done',
  BUILDING_AUTOFIRE: 'Type "auto" or "ask", or click a button above',
  WORKING_FIRST: 'Working on your request…',
  WORKING_FIRED: 'Skill is firing…',
  CSAT_FIRST: 'Rate above — or send a new query to fire the Skill again',
  CSAT_FIRED: 'Rate above — or keep going with another query',
  READY: 'Ask anything — your Skill will auto-fire on a match',
  DECLINED: 'Ask anything',
};

export function Composer() {
  const send = useChat((s) => s.sendUserMessage);
  const state = useChat((s) => s.state);
  const skill = useChat((s) => s.skill);
  const [value, setValue] = useState('');
  const taRef = useRef<HTMLTextAreaElement | null>(null);

  const disabled =
    state === 'WORKING_FIRST' ||
    state === 'WORKING_FIRED';

  useEffect(() => {
    if (!disabled) taRef.current?.focus();
  }, [disabled, state]);

  // Auto-resize textarea up to ~6 lines.
  useEffect(() => {
    const el = taRef.current;
    if (!el) return;
    el.style.height = '0px';
    el.style.height = `${Math.min(el.scrollHeight, 156)}px`;
  }, [value]);

  const submit = async () => {
    const v = value.trim();
    if (!v || disabled) return;
    setValue('');
    await send(v);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submit();
    }
  };

  return (
    <div className="pointer-events-none sticky bottom-0 z-20 flex justify-center pb-5 pt-3">
      <div className="pointer-events-auto w-full max-w-3xl px-4">
        <div
          className={cn(
            'glass flex items-end gap-2 rounded-2xl border-line/80 px-4 py-3 shadow-lg shadow-black/[0.04]',
            disabled && 'opacity-60',
          )}
        >
          <textarea
            ref={taRef}
            rows={1}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={disabled}
            placeholder={PLACEHOLDERS[state] ?? ''}
            aria-label="Message Claude"
            className={cn(
              'focus-ring max-h-[156px] flex-1 resize-none bg-transparent px-1 py-1.5 text-[15px] leading-relaxed text-ink',
              'placeholder:text-mute focus:outline-none',
            )}
          />
          <button
            type="button"
            onClick={() => void submit()}
            disabled={disabled || value.trim().length === 0}
            aria-label="Send"
            className={cn(
              'focus-ring grid h-9 w-9 place-items-center rounded-full transition',
              'bg-brand-orange text-white shadow-sm hover:bg-brand-orange-strong',
              'disabled:cursor-not-allowed disabled:bg-line disabled:text-mute disabled:shadow-none',
            )}
          >
            <ArrowUp size={16} strokeWidth={2.75} />
          </button>
        </div>
        <div className="mt-2 flex items-center justify-between px-2 text-[11px] text-mute">
          <span>
            {skill ? (
              <>
                <span className="font-semibold text-brand-purple">●</span> Skill active:{' '}
                <code className="font-mono text-ink-2">{skill.name}</code>{' '}
                <span className="text-mute/70">· {skill.autoFire ? 'auto-fires' : 'asks first'}</span>
              </>
            ) : (
              'Skill Genome runs locally on your prompt history. Privacy controls in Settings (coming soon).'
            )}
          </span>
          <span className="hidden sm:inline">⏎ to send · Shift+⏎ for newline</span>
        </div>
      </div>
    </div>
  );
}
