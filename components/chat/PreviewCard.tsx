'use client';

import { ArrowUpRight, Code2, FileText, Presentation } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface PreviewCardProps {
  kind: 'deck' | 'doc' | 'code';
  title: string;
  subtitle: string;
  href: string;
}

const KIND_META: Record<
  PreviewCardProps['kind'],
  { Icon: typeof Presentation; tint: string; iconWrap: string }
> = {
  deck: {
    Icon: Presentation,
    tint: 'border-brand-purple/30 hover:border-brand-purple/60',
    iconWrap: 'bg-tint-violet text-brand-purple',
  },
  doc: {
    Icon: FileText,
    tint: 'border-brand-blue/30 hover:border-brand-blue/60',
    iconWrap: 'bg-tint-blue text-brand-blue',
  },
  code: {
    Icon: Code2,
    tint: 'border-brand-green/30 hover:border-brand-green/60',
    iconWrap: 'bg-tint-green text-brand-green',
  },
};

export function PreviewCard({ kind, title, subtitle, href }: PreviewCardProps) {
  const { Icon, tint, iconWrap } = KIND_META[kind];

  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'focus-ring group inline-flex max-w-md items-center gap-3 rounded-xl border bg-white px-3.5 py-3 transition',
        'shadow-sm hover:shadow-md',
        tint,
      )}
      aria-label={`Open preview: ${title}`}
    >
      <div className={cn('grid h-10 w-10 flex-shrink-0 place-items-center rounded-lg', iconWrap)}>
        <Icon size={20} strokeWidth={2} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[14px] font-semibold text-ink">{title}</div>
        <div className="truncate text-[12px] text-mute">{subtitle}</div>
      </div>
      <div className="flex items-center gap-1 text-[12px] font-semibold text-mute group-hover:text-ink">
        Preview
        <ArrowUpRight size={14} strokeWidth={2.5} />
      </div>
    </Link>
  );
}
