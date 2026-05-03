'use client';

import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'green' | 'dark' | 'ghost';

interface CtaButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-brand-orange text-white hover:bg-brand-orange-strong active:translate-y-px',
  green: 'bg-brand-green text-white hover:bg-brand-green/90 active:translate-y-px',
  dark: 'bg-ink text-paper hover:bg-ink-2 active:translate-y-px',
  ghost:
    'bg-white text-ink-2 border border-line hover:border-brand-orange/60 hover:text-brand-orange',
};

export const CtaButton = forwardRef<HTMLButtonElement, CtaButtonProps>(
  ({ variant = 'primary', className, children, ...rest }, ref) => {
    return (
      <button
        ref={ref}
        type="button"
        className={cn(
          'focus-ring inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold tracking-tight transition',
          'shadow-sm disabled:cursor-not-allowed disabled:opacity-50',
          VARIANTS[variant],
          className,
        )}
        {...rest}
      >
        {children}
      </button>
    );
  },
);

CtaButton.displayName = 'CtaButton';
