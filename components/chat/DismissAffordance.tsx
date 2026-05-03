'use client';

import { X } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface DismissAffordanceProps {
  onDismiss: (variant: 'now' | 'never') => void;
  className?: string;
  /** Visible label for the secondary "never" action — used in tooltip + aria. */
  neverLabel?: string;
}

const LONG_PRESS_MS = 600;

export function DismissAffordance({
  onDismiss,
  className,
  neverLabel = 'Never for this',
}: DismissAffordanceProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const firedNeverRef = useRef(false);
  const [pressing, setPressing] = useState(false);

  const startPress = useCallback(() => {
    firedNeverRef.current = false;
    setPressing(true);
    timerRef.current = setTimeout(() => {
      firedNeverRef.current = true;
      setPressing(false);
      onDismiss('never');
    }, LONG_PRESS_MS);
  }, [onDismiss]);

  const cancelPress = useCallback(() => {
    setPressing(false);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const handleClick = useCallback(() => {
    if (firedNeverRef.current) {
      // Long-press already triggered "never"; don't double-fire.
      firedNeverRef.current = false;
      return;
    }
    onDismiss('now');
  }, [onDismiss]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>) => {
      // Shift+Esc on a focused dismiss button = "Never for this".
      if (e.key === 'Escape' && e.shiftKey) {
        e.preventDefault();
        onDismiss('never');
      }
    },
    [onDismiss],
  );

  return (
    <button
      type="button"
      title={`Click: Not now · Long-press: ${neverLabel} · Shift+Esc: ${neverLabel}`}
      aria-label={`Dismiss · Long-press for ${neverLabel}`}
      className={cn(
        'focus-ring grid h-6 w-6 place-items-center rounded-full border border-transparent',
        'text-ink/40 transition hover:border-ink/15 hover:bg-black/5 hover:text-ink/80',
        pressing && 'scale-95 bg-brand-red/10 text-brand-red',
        className,
      )}
      onMouseDown={startPress}
      onMouseUp={cancelPress}
      onMouseLeave={cancelPress}
      onTouchStart={startPress}
      onTouchEnd={cancelPress}
      onTouchCancel={cancelPress}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onContextMenu={(e) => {
        // Right-click on desktop = "Never for this" (alternative to long-press).
        e.preventDefault();
        onDismiss('never');
      }}
    >
      <X size={14} strokeWidth={2.5} />
    </button>
  );
}
