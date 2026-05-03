import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { DECKS, deckBySlug } from '@/lib/templates';

interface PageProps {
  params: { slug: string };
}

export function generateStaticParams() {
  return DECKS.map((d) => ({ slug: d.slug }));
}

export function generateMetadata({ params }: PageProps): Metadata {
  const deck = deckBySlug(params.slug);
  if (!deck) return { title: 'Preview not found' };
  return {
    title: `${deck.filename} — Skill Genome`,
  };
}

const ACCENTS = [
  { tint: 'from-violet-500/15 to-violet-500/0', dot: 'bg-violet-500' },
  { tint: 'from-orange-500/15 to-orange-500/0', dot: 'bg-orange-500' },
  { tint: 'from-emerald-500/15 to-emerald-500/0', dot: 'bg-emerald-500' },
  { tint: 'from-blue-500/15 to-blue-500/0', dot: 'bg-blue-500' },
  { tint: 'from-rose-500/15 to-rose-500/0', dot: 'bg-rose-500' },
];

const ACCENT_TEXT_BY_KIND = {
  violet: 'text-brand-purple bg-brand-purple/15 border-brand-purple/40',
  blue: 'text-brand-blue bg-brand-blue/15 border-brand-blue/40',
  green: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/40',
  orange: 'text-brand-orange-soft bg-brand-orange/20 border-brand-orange/40',
} as const;

const ACCENT_HIGHLIGHT_BY_KIND = {
  violet: 'text-brand-orange-soft',
  blue: 'text-brand-orange-soft',
  green: 'text-emerald-400',
  orange: 'text-brand-orange-soft',
} as const;

export default function DeckPreviewPage({ params }: PageProps) {
  const deck = deckBySlug(params.slug);
  if (!deck) notFound();

  return (
    <div className="min-h-dvh bg-[#0F0E0C] text-paper">
      {/* Top bar */}
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#0F0E0C]/85 px-6 py-3 backdrop-blur">
        <Link
          href="/chat"
          className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-sm font-medium text-paper/80 transition hover:border-white/30 hover:text-paper"
        >
          <ArrowLeft size={14} strokeWidth={2.5} />
          Back to chat
        </Link>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[13px] text-paper/60">{deck.filename}</span>
          <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-paper/70">
            preview
          </span>
        </div>
        <div
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] ${ACCENT_TEXT_BY_KIND[deck.cover.accent]}`}
        >
          <Sparkles size={12} strokeWidth={2.5} />
          Built by slide-builder
        </div>
      </header>

      {/* Cover slide */}
      <section
        className={`relative mx-auto mt-8 flex h-[480px] w-full max-w-5xl flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br ${deck.cover.coverGradient} p-12 shadow-2xl`}
      >
        <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-paper/50">
          {deck.cover.eyebrow}
        </div>
        <div>
          <h1 className="font-serif text-[68px] font-semibold leading-[1.05] tracking-tight text-paper">
            {deck.cover.titleTop}
            <br />
            <span className={`italic ${ACCENT_HIGHLIGHT_BY_KIND[deck.cover.accent]}`}>
              {deck.cover.titleAccent}
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-[18px] leading-relaxed text-paper/70">
            {deck.cover.description}
          </p>
        </div>
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-paper/40">
          <span>{deck.cover.audience}</span>
          <span>{deck.cover.stage}</span>
        </div>
      </section>

      {/* Section slides */}
      <section className="mx-auto mt-8 grid w-full max-w-5xl grid-cols-1 gap-6 pb-24 md:grid-cols-2">
        {deck.sections.map((sec, i) => {
          const accent = ACCENTS[i % ACCENTS.length];
          return (
            <article
              key={sec.number}
              className={`relative flex h-[300px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br ${accent.tint} bg-[#161412] p-7 shadow-xl`}
            >
              <div className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-paper/50">
                <span className={`h-2 w-2 rounded-full ${accent.dot}`} />
                Slide {sec.number}
              </div>
              <h2 className="font-serif text-[28px] font-semibold leading-[1.15] tracking-tight text-paper">
                {sec.title}
              </h2>
              <ul className="mt-5 flex flex-col gap-2.5">
                {sec.bullets.map((b) => (
                  <li key={b} className="flex gap-2.5 text-[15px] leading-snug text-paper/80">
                    <span className="mt-2 inline-block h-1 w-1 flex-shrink-0 rounded-full bg-paper/50" />
                    {b}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-6 py-5 text-center text-[12px] text-paper/50">
        Generated by{' '}
        <span className={`font-semibold ${ACCENT_HIGHLIGHT_BY_KIND[deck.cover.accent]}`}>
          Skill Genome
        </span>{' '}
        · confidence{' '}
        <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[11px] text-emerald-400">
          92%
        </span>
        {' · '}
        <Link href="/chat" className="underline hover:text-paper">
          rate this fire in chat ↗
        </Link>
      </footer>
    </div>
  );
}
