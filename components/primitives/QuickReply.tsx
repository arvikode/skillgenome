'use client';

import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface QuickReplyProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

export const QuickReply = forwardRef<HTMLButtonElement, QuickReplyProps>(
  ({ selected, className, children, ...rest }, ref) => {
    return (
      <button
        ref={ref}
        type="button"
        className={cn(
          'focus-ring inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition',
          selected
            ? 'border-brand-purple bg-brand-purple text-white shadow-sm'
            : 'border-line bg-white text-ink-2 hover:border-brand-purple/60 hover:text-brand-purple',
          className,
        )}
        {...rest}
      >
        {children}
      </button>
    );
  },
);

QuickReply.displayName = 'QuickReply';
