import type { SkillTemplate } from './types';

// ────────────────────────────────────────────────────────────────────
// Slide-builder: short streaming line + deck fixtures rendered on /preview/[slug]
// ────────────────────────────────────────────────────────────────────

export interface DeckSection {
  number: number;
  title: string;
  bullets: string[];
}

export interface DeckFixture {
  slug: string;
  /** chat-message line streamed back when this deck is delivered */
  chatLine: string;
  /** displayed in the preview card (filename-style) */
  filename: string;
  /** small caption under filename */
  subtitle: string;
  /** cover slide */
  cover: {
    eyebrow: string;
    titleTop: string;
    titleAccent: string;
    description: string;
    audience: string;
    stage: string;
    /** tailwind gradient utility for the cover */
    coverGradient: string;
    /** brand-purple / brand-blue / brand-green — drives accents in preview */
    accent: 'violet' | 'blue' | 'green' | 'orange';
  };
  sections: DeckSection[];
}

const launchDeck: DeckFixture = {
  slug: 'launch-announcement',
  chatLine: "Here's your deck — launch announcement, 5 sections, brand fonts, dark mode by default.",
  filename: 'launch-announcement.deck',
  subtitle: '5 slides · brand fonts · dark mode · ~30s read',
  cover: {
    eyebrow: 'Slide 0 · Cover',
    titleTop: 'The Launch',
    titleAccent: 'Announcement',
    description:
      'Drafted from your last 3 slide prompts. Open to scrub through the 5 sections.',
    audience: 'Anthropic · Internal',
    stage: 'Draft · v0.1',
    coverGradient: 'from-violet-600/30 via-[#1a1814]/80 to-[#1a1814]',
    accent: 'violet',
  },
  sections: [
    {
      number: 1,
      title: 'Opening — the launch in one line',
      bullets: [
        "Hook: what's new, why now",
        'Audience: who this matters for',
        'Tone: confident, not breathless',
      ],
    },
    {
      number: 2,
      title: "The problem we're solving",
      bullets: [
        'The gap before this launch existed',
        'One concrete user moment that hurt',
        'Quantified pain (a number, not an adjective)',
      ],
    },
    {
      number: 3,
      title: 'What we built',
      bullets: [
        'The product in 7 words',
        'One screenshot or motion clip',
        'What it does that nothing else does',
      ],
    },
    {
      number: 4,
      title: 'Why it works',
      bullets: [
        'The mechanism, not just the feature',
        'Proof point: a metric, a quote, or a demo',
        'What changes for the user this week',
      ],
    },
    {
      number: 5,
      title: "What's next",
      bullets: [
        'Roll-out plan + dates',
        'How to follow along (link)',
        'The single ask — share, click, or sign up',
      ],
    },
  ],
};

const q2RevenueDeck: DeckFixture = {
  slug: 'q2-revenue-review',
  chatLine: "Here's your deck — Q2 revenue review, 5 sections, finance template, ready for Tuesday's read.",
  filename: 'q2-revenue-review.deck',
  subtitle: '5 slides · finance template · numbers placeholders · ~45s read',
  cover: {
    eyebrow: 'Slide 0 · Cover',
    titleTop: 'Q2 Revenue',
    titleAccent: 'Review',
    description:
      "Same slide-builder Skill — second fire. Numbers are scaffolded; swap in the live finance pull before Tuesday's read.",
    audience: 'Finance + Exec',
    stage: 'Draft · v0.1',
    coverGradient: 'from-emerald-600/30 via-[#1a1814]/80 to-[#1a1814]',
    accent: 'green',
  },
  sections: [
    {
      number: 1,
      title: 'Headline numbers',
      bullets: [
        'Total revenue: $X.XM (+XX% QoQ)',
        'Net new ARR: $X.XM (+XX% QoQ)',
        'Gross margin: XX% (flat QoQ)',
      ],
    },
    {
      number: 2,
      title: 'What drove the quarter',
      bullets: [
        'Enterprise wins: N closed (vs N in Q1)',
        'Pro upgrades: +X% conversion from new pricing',
        'Net retention: 1XX% (up from 1XX%)',
      ],
    },
    {
      number: 3,
      title: 'What slowed us down',
      bullets: [
        'Mid-market churn ticked up X.X pts',
        'Top-3 lost deals: pricing · missing Code · no SOC2',
        'APAC pipeline coverage thin (~1.4× vs 2.5× target)',
      ],
    },
    {
      number: 4,
      title: 'Q3 plan in one slide',
      bullets: [
        'Ship Code Skills GA — unblocks 6 enterprise deals',
        'SOC2 Type II — close late-stage finance pipeline',
        'Hire 2 APAC AEs + 1 SE',
      ],
    },
    {
      number: 5,
      title: 'What we need',
      bullets: [
        'Eng: 2 more weeks for Code GA',
        'Sales: green-light APAC hires this week',
        'Exec: align on pricing experiment in Q4',
      ],
    },
  ],
};

export const DECKS: DeckFixture[] = [launchDeck, q2RevenueDeck];

const DECKS_BY_SLUG: Record<string, DeckFixture> = Object.fromEntries(
  DECKS.map((d) => [d.slug, d]),
);

export function deckBySlug(slug: string): DeckFixture | undefined {
  return DECKS_BY_SLUG[slug];
}

/** Pick the deck to deliver for the Nth fire (0-indexed). Wraps around. */
export function deckForFireIndex(idx: number): DeckFixture {
  return DECKS[idx % DECKS.length];
}

// ────────────────────────────────────────────────────────────────────
// Email + code-review: streamed inline as text (no preview artifact)
// ────────────────────────────────────────────────────────────────────

const emailDraft = `Here's a tightened reply you can send as-is.

Subject: Quick follow-up on next steps

Hi [Name],

Thanks for the note — short version: yes, I'm in. Three things to lock down before we move:

1. Scope. Confirming the work covers [X], [Y], and explicitly excludes [Z].
2. Timeline. I'm aiming for a first draft by [date], full delivery by [date]. Does that line up?
3. Logistics. Best way to send drafts — Slack, Notion, or email? I default to Notion unless you say otherwise.

If those three look right, I'll have the kickoff doc in your inbox by end of day.

Best,
[Your name]

P.S. Happy to jump on a quick call this week if any of the above needs more nuance.`;

const codeReview = `Here's a review pass on the diff. Findings ordered by impact.

BLOCKERS (fix before merge)
• Race condition in the new event handler — two concurrent calls can both pass the existence check before either writes. Wrap in a transaction or use a single upsert.
• Missing auth check on the GET endpoint — current code returns 200 to unauthenticated callers. Add the existing middleware.

NIT (request changes, but not blocking)
• The retry loop has no backoff — three consecutive 429s in 30ms will keep firing. Add jitter.
• Variable naming: \`d\`, \`d2\`, \`tmp\` in the parser — please rename for grep-ability.
• The new util is identical to \`lib/util/normalize.ts\` — dedupe.

LOOKS GOOD
• Test coverage on the happy path is thorough.
• Error logging is structured, with the right metadata.
• The migration is reversible. Nice.

That's the review.`;

/**
 * The text to stream into the chat for a given Skill template.
 * For slide-builder, the chat-line varies per deck fixture; pass a deckSlug
 * to pick a specific one, otherwise the first deck is used.
 */
export function streamTextFor(template: SkillTemplate, deckSlug?: string): string {
  switch (template) {
    case 'slide-builder': {
      const deck = (deckSlug && deckBySlug(deckSlug)) || DECKS[0];
      return deck.chatLine;
    }
    case 'email-polisher':
      return emailDraft;
    case 'code-reviewer':
      return codeReview;
    default: {
      const _exhaust: never = template;
      return _exhaust;
    }
  }
}

/** Split a template into stream chunks (~one word at a time, preserving whitespace). */
export function chunkForStream(text: string): string[] {
  const chunks: string[] = [];
  const tokens = text.split(/(\s+)/);
  for (const t of tokens) {
    if (t.length === 0) continue;
    chunks.push(t);
  }
  return chunks;
}
