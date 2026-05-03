# Skill Genome — MVP

A clickable demo of **Skill Genome** inside Claude — the in-product feature that detects
repetition in a user's prompt history, drafts a Skill from it in one tap, and auto-fires that
Skill on the next matching prompt.

This MVP collapses the full deck vision into a **single-screen chat experience** so the loop
is legible in 90 seconds. See [`DESIGN.md`](./DESIGN.md) for the full design doc, and
[`gpt_5_5_out/stepbystep_gpt5.5_dashboard.html`](../gpt_5_5_out/stepbystep_gpt5.5_dashboard.html)
for the source pitch deck.

---

## What you'll see in the demo

1. Open `/chat`. Type any query (try **`make slides for the launch announcement`**).
2. Claude responds with a violet **Skill Genome** card: *"I notice this is something you might do
   often. Want me to save it as a Skill?"*
3. Click **Yes, build it** → Claude runs a 3-question inline wizard:
   - **Name** — accept the suggested `slide-builder` or type your own.
   - **Requirements** — one sentence about how you like these done.
   - **Auto-fire pref** — silently auto-fire on a match, or always ask first.
4. Claude confirms the Skill is saved, then **streams a realistic output** word-by-word over
   ~3 seconds.
5. Rate the result with 👍 or 👎.
6. Send **another query** in the same chat. You'll see `✓ slide-builder fired` instantly,
   followed by a streamed output and another CSAT prompt — **no wizard repeat**.
7. **+ New chat** in the top bar resets state so you can demo the loop from scratch.

The `×` in the top-right of any Skill Genome card dismisses it. Long-press (≥600ms) or
right-click the `×` for *"Never for this kind of prompt"*. **Shift+Esc** while focused on the
`×` does the same — keyboard equivalent for accessibility.

---

## Stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** + design tokens ported from the deck's CSS variables
- **Zustand** for the conversation state machine
- **`/api/respond`** — server-side streaming endpoint (Web Streams API) that chunks the
  pre-canned templates word-by-word
- **`/api/reset`** — server hook for the *+ New chat* action (no-op today; analytics later)
- **lucide-react** for icons

There is **no LLM call**, **no vector DB**, **no auth**. Everything is mocked:

- The "pattern detection" trigger fires on the **first** query (deck spec is the 3rd within 7d).
- Skill output is one of three pre-canned templates (slide outline, email draft, code-review
  checklist), routed by keywords in the first query.
- CSAT votes live in client state and are logged to the Zustand store only.

---

## Run locally

```bash
pnpm install
pnpm dev          # opens http://localhost:3000 → redirects to /chat
```

Other scripts:

```bash
pnpm build        # production build (output in .next/)
pnpm start        # serve the production build
pnpm exec tsc --noEmit   # typecheck only
pnpm lint         # next lint (eslint)
```

---

## Deploy to Vercel

```bash
# one-time
pnpm dlx vercel link
pnpm dlx vercel --prod
```

Or push to GitHub and connect the repo from the Vercel dashboard. No environment variables are
required — the app is fully self-contained.

A custom domain is optional. The default `*.vercel.app` URL works for the demo.

---

## Project layout

```
skill-genome-app/
├── DESIGN.md              ← single source of truth for the build
├── README.md              ← you are here
├── app/
│   ├── layout.tsx         ← root layout, font loading, metadata
│   ├── page.tsx           ← redirects to /chat
│   ├── globals.css        ← Tailwind + light-glass surface styles
│   ├── chat/page.tsx      ← THE entire product
│   └── api/
│       ├── respond/route.ts   ← streams the next assistant template
│       └── reset/route.ts     ← + New chat ack
├── components/
│   ├── shell/TopBar.tsx
│   ├── chat/              ← ChatThread, ChatBubble, Composer, ActivationCard,
│   │                         WizardQuestion, CsatBar, DismissAffordance
│   └── primitives/        ← CtaButton, QuickReply
├── lib/
│   ├── types.ts           ← ConvState, Message, Skill, Vote
│   ├── store.ts           ← Zustand state machine + streaming client
│   ├── router.ts          ← keyword → template router
│   ├── templates.ts       ← 3 pre-canned outputs
│   ├── tokens.ts          ← design tokens (colours, font sizes)
│   └── utils.ts           ← cn(), uid(), nowIso()
└── tailwind.config.ts     ← deck colour ramp + font scale
```

---

## What's intentionally not built (Phase 2+)

The deck describes a fuller system — Repetition Feed, Confidence panel, Drift detection,
Skills Health, Architecture page, persona switching, real pattern detection over prompt
history, vector-DB lookup, marketplace. All of these are deliberately out of scope for the
MVP and noted in [`DESIGN.md`](./DESIGN.md) §0 for the next iteration.
