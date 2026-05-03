# Skill Genome — MVP Design Doc

> Source of truth for building the Skill Genome MVP web app.
> Pitch deck reference: [`gpt_5_5_out/stepbystep_gpt5.5_dashboard.html`](../gpt_5_5_out/stepbystep_gpt5.5_dashboard.html)
>
> **MVP scope**: A single-screen chat demo that runs the entire Skill Genome loop inside one
> browser tab. No vector DB, no prompt-history mining, no multi-pattern dashboard, no personas.
> Just the loop that makes the *idea* legible to a mentor in 90 seconds.
>
> Target deploy: **Vercel** · Stack: **Next.js 14 (App Router) + TypeScript + Tailwind + shadcn/ui**.

---

## Table of contents

0. [What changed since the previous version](#0-what-changed-since-the-previous-version)
1. [The MVP loop in one paragraph](#1-the-mvp-loop-in-one-paragraph)
2. [Recommended stack](#2-recommended-stack)
3. [The single-screen flow](#3-the-single-screen-flow)
4. [Architecture](#4-architecture)
5. [Phase-by-phase build steps](#5-phase-by-phase-build-steps)
6. [Acceptance criteria](#6-acceptance-criteria)
7. [Open decisions](#7-open-decisions)

---

## 0. What changed since the previous version

This version collapses the doc against an MVP-first scope decision. The product story stays the
same; the *built surface area* shrinks dramatically.

| Area | Previous version | **MVP (this version)** |
|---|---|---|
| Trigger | Detect on the **3rd** matching prompt within 7d | **Any first query** in a fresh chat triggers Skill Genome |
| Save flow | 1-tap save of an auto-drafted Skill | **Chat-driven Q&A wizard** — Claude asks 2–3 inline questions, user replies in chat |
| Auto-fire | Fires days later on a fresh prompt elsewhere | Fires on the **next query in the same chat session** |
| "Complete the work" | Not built — only mocked in the deck | **Streaming text response** — Claude "types" a realistic fake output |
| Routes built | `/chat`, `/skills/feed`, `/skills/health`, `/skills/[slug]`, `/skills/[slug]/drift`, `/about/architecture`, `/dev/components` | **Just `/chat`** |
| Personas | Aanya + Karan (switchable) | **None** — single demo flow |
| Backend mocks | Pattern store, fire log, drift signals, persona reseed | **One in-memory `Skill` per session + a fire log** |
| Total effort | ~4.5 days | **~2 days** |

What's preserved: the deck's visual vocabulary (browser frame, brand/success/warn bubbles, CTA
buttons, `×` dismiss affordance, light glassmorphism on the chat surface).

What's explicitly **out** for MVP (and acknowledged on the deck as Phase 2+):
Repetition Feed · Confidence panel · Drift detection · Skills Health · Architecture page ·
Privacy controls UI · Compose / Browse / Publish · Marketplace.

---

## 1. The MVP loop in one paragraph

A user opens a fresh `/chat`, types any query, and Claude responds with a Skill Genome activation
card instead of a normal answer. Claude then runs a brief inline Q&A (name → key requirements →
auto-fire preference), confirms the Skill is saved, streams a realistic output to fulfil the
original request, and asks for a 👍/👎 rating. On every **subsequent** query in the same chat,
Claude shows a one-line "✓ <skill> fired" confirmation, streams the output, and asks for CSAT
again. A "+ New chat" button in the top bar resets state so the loop can be replayed.

That's it. That's the whole MVP.

---

## 2. Recommended stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 14 (App Router) + TypeScript** | Streaming responses via `ReadableStream` in route handlers; zero-config Vercel deploy. |
| Styling | **Tailwind CSS** + CSS variables for the deck palette | Deck colours port over verbatim. |
| Components | **shadcn/ui** (just `button`, `tooltip`, `badge`, `separator`) | Accessible by default, tiny footprint. |
| Client state | **Zustand** | Holds the chat thread + the session's single `Skill` + the conversation state machine. |
| Streaming | **Web Streams API** + `text/event-stream` | One route handler at `/api/respond` streams pre-canned tokens to the client. |
| Icons | **lucide-react** | Matches Anthropic / shadcn aesthetic. |
| Fonts | **`next/font`** — Inter + Source Serif 4 | Deck typography. |
| Animation | **framer-motion** (sparingly) | Bubble fade-in, dismiss `×` micro-interaction. |
| Deploy | **Vercel** (Production + Preview per branch) | Chosen target. |

Dropped from the previous plan: drift API, persona API, multi-pattern store, architecture-page
component library — none of these surfaces exist in MVP.

---

## 3. The single-screen flow

The whole product is one route (`/chat`) driven by a five-state machine. The user types into a
single composer at the bottom; Claude's responses are pre-canned and streamed in.

### 3.1 State machine

```mermaid
stateDiagram-v2
    [*] --> IDLE: open /chat
    IDLE --> BUILDING_NAME: user sends 1st query
    BUILDING_NAME --> BUILDING_REQS: user replies with name
    BUILDING_REQS --> BUILDING_AUTOFIRE: user replies with requirements
    BUILDING_AUTOFIRE --> WORKING_FIRST: user picks auto-fire pref
    WORKING_FIRST --> CSAT_FIRST: stream completes
    CSAT_FIRST --> READY: user votes
    READY --> WORKING_FIRED: user sends Nth query (N>=2)
    WORKING_FIRED --> CSAT_FIRED: stream completes
    CSAT_FIRED --> READY: user votes
    READY --> [*]: + New chat clicked
```

### 3.2 The full session as a script

```
TURN 1 (cold chat)

  User:    "make slides for the launch announcement"

  Claude:  ✷ I notice this is something you might do often.
           Want me to save it as a Skill so it gets easier next time?
           [Yes, build it]   [Not now ×]

  User:    [Yes, build it]

  Claude:  Great. What should I call this Skill?
           Suggestion: slide-builder

  User:    "slide-builder works"

  Claude:  Got it. Anything important about how you like these done?
           (e.g., format, tone, length — one sentence is fine)

  User:    "5 sections, brand fonts, dark mode default"

  Claude:  Last thing — when this comes up again, should I:
           [● Auto-fire silently]   [○ Ask first]

  User:    [Auto-fire silently]

  Claude:  ✓ Skill saved: slide-builder.
           Working on your slides now…

           [streamed output: a real-looking slide outline appears
            token-by-token over ~3 seconds]

           Done. How did I do?  [👍 Yes]  [👎 No]  [Edit Skill]

  User:    [👍 Yes]

  Claude:  Thanks. Skill rated.

────────────────────────────────────────────────────────────────────

TURN 2+ (any subsequent query in the same chat)

  User:    "draft slides for next week's standup"

  Claude:  ✓ slide-builder fired (auto)

           [streamed output: another slide outline, same style]

           Done. How did I do?  [👍 Yes]  [👎 No]

  User:    [👎 No]

  Claude:  Got it — logged. Want to tweak the Skill?  [Edit Skill]
```

### 3.3 Pre-canned templates (recognise → respond)

The first query is matched against a tiny keyword router and one of three Skill templates is
seeded. If nothing matches, **slide-builder** is the default.

| First-query keyword | Suggested Skill name | Streamed output |
|---|---|---|
| `slide`, `deck`, `presentation` | `slide-builder` | 5-section slide outline |
| `email`, `reply`, `draft` | `email-polisher` | Polished email draft |
| `code`, `review`, `pr`, `diff` | `code-reviewer` | Code-review checklist |
| (none of the above) | `slide-builder` (default) | 5-section slide outline |

Templates live in `lib/templates.ts` as static strings; the streaming endpoint reads from there
and chunks them by word.

---

## 4. Architecture

### 4.1 Folder layout

```
skill-genome-app/
├── DESIGN.md                          ← this file
├── README.md                          ← (Phase 0) quickstart + deploy
├── package.json
├── next.config.mjs
├── tailwind.config.ts
├── tsconfig.json
├── app/
│   ├── layout.tsx                     ← TopBar + global font loading
│   ├── page.tsx                       ← redirects to /chat
│   ├── globals.css                    ← Tailwind + deck CSS variables
│   ├── chat/
│   │   └── page.tsx                   ← THE entire product
│   └── api/
│       ├── respond/route.ts           ← streams the next bot turn (event-stream)
│       └── reset/route.ts             ← clears session state ("+ New chat")
├── components/
│   ├── shell/
│   │   └── TopBar.tsx                 ← Anthropic wordmark · "Skill Genome BETA" pill · "+ New chat"
│   ├── chat/
│   │   ├── ChatThread.tsx             ← scrolling list of bubbles
│   │   ├── Composer.tsx               ← bottom input + send button
│   │   ├── ChatBubble.tsx             ← variants: user · assistant · brand · success · warn
│   │   ├── DismissAffordance.tsx      ← × in top-right of brand/success bubbles
│   │   ├── ActivationCard.tsx         ← Turn 1 — "✷ I notice…" + Yes/Not now
│   │   ├── WizardQuestion.tsx         ← single-question prompt with quick-reply chips
│   │   ├── AutoFireBadge.tsx          ← "✓ slide-builder fired (auto)" one-liner
│   │   ├── StreamingOutput.tsx        ← renders the token stream from /api/respond
│   │   └── CsatBar.tsx                ← 👍 / 👎 / Edit Skill row
│   └── primitives/
│       ├── CtaButton.tsx              ← deck's .cta (orange / green / dark variants)
│       └── QuickReply.tsx             ← square-ish reply chip used by ActivationCard + Wizard
├── lib/
│   ├── types.ts                       ← see §4.3
│   ├── store.ts                       ← Zustand: thread[], skill, state, csatLog[]
│   ├── templates.ts                   ← pre-canned outputs (slide / email / code-review)
│   ├── router.ts                      ← keyword → template matcher
│   └── tokens.ts                      ← design tokens (colours, fs)
├── public/
│   └── (favicon, og-image, anthropic-wordmark.svg)
└── styles/
    └── (any global CSS overrides)
```

That's **2 routes, 2 API endpoints, 8 React components**. Everything else is Tailwind.

### 4.2 The 2 API endpoints

| Method + path | Body | Returns |
|---|---|---|
| `POST /api/respond` | `{ thread: Message[], state: ConvState }` | `text/event-stream` — chunks of the next assistant message |
| `POST /api/reset` | — | `{ ok: true }` (client also clears Zustand) |

`/api/respond` is the only non-trivial server logic. It inspects the Zustand state passed in and
returns the right next chunk:

- `IDLE` → first user msg arrives → return the activation card text
- `BUILDING_NAME` / `BUILDING_REQS` / `BUILDING_AUTOFIRE` → return the next wizard question
- `WORKING_FIRST` → look up template via `lib/router.ts` → stream the output word-by-word
- `WORKING_FIRED` → stream the same template again (or a small variation)
- `CSAT_*` → return the CSAT prompt

### 4.3 Data model

`lib/types.ts` — deliberately tiny:

```ts
export type ConvState =
  | 'IDLE'
  | 'BUILDING_NAME'
  | 'BUILDING_REQS'
  | 'BUILDING_AUTOFIRE'
  | 'WORKING_FIRST'
  | 'CSAT_FIRST'
  | 'READY'
  | 'WORKING_FIRED'
  | 'CSAT_FIRED';

export type SkillTemplate = 'slide-builder' | 'email-polisher' | 'code-reviewer';

export type Vote = 'up' | 'down';

export type BubbleKind = 'user' | 'assistant' | 'brand' | 'success' | 'warn';

export interface Message {
  id: string;
  kind: BubbleKind;
  text: string;
  dismissible?: boolean;
  createdAt: string;
}

export interface Skill {
  name: string;             // e.g. "slide-builder"
  template: SkillTemplate;  // which output template to use
  requirements: string;     // free-form one-liner from BUILDING_REQS
  autoFire: boolean;        // true = silent, false = ask first (still auto-fires for MVP)
  createdAt: string;
}

export interface CsatEntry {
  turnId: string;
  vote: Vote;
  votedAt: string;
}
```

### 4.4 Design tokens

Ported from the deck's CSS variables. Same palette as the previous version of this doc — just
listing the chat-relevant ones here:

```ts
// lib/tokens.ts
export const color = {
  brand: { orange: '#C96442', blue: '#2563EB', green: '#059669', purple: '#7C3AED' },
  ink: '#1A1814', mute: '#6B6258', line: '#E5DCD0', paper: '#FAF6F1',
  tint: { violet: '#F5F3FF', green: '#ECFDF5', rose: '#FEF2F2' },
} as const;
```

The chat surface uses **light glassmorphism**: soft blue/white gradient bg, `rgba(255,255,255,0.7)`
bubbles with `backdrop-filter: blur(12px)`, brand bubbles tinted violet, success bubbles tinted
green. Direct port of the Slide-6 mockup styling.

---

## 5. Phase-by-phase build steps

Total estimated effort: **~2 working days** for one engineer. Each phase ends with a deployable
Vercel preview URL.

### Phase 0 — Scaffold + first paint (0.25 day)

- `pnpm dlx create-next-app@14 . --ts --tailwind --app --eslint`
- `pnpm dlx shadcn-ui@latest init`; install `button` only
- Wire `next/font` for Inter + Source Serif 4
- Port `lib/tokens.ts` and extend `tailwind.config.ts`
- Build `<TopBar>` with Anthropic wordmark + "Skill Genome BETA" pill + "+ New chat" button
- `app/page.tsx` redirects to `/chat`; `/chat` renders the empty thread + composer
- `git init`, push to GitHub, link Vercel project, ship a production URL

**Done when:** Vercel URL renders an empty chat shell with a working composer (typing posts a no-op user bubble).

### Phase 1 — Static loop, no streaming yet (0.5 day)

- Author `lib/types.ts`, `lib/store.ts` (Zustand), `lib/router.ts`, `lib/templates.ts`
- Build chat primitives: `<ChatBubble>` (5 variants), `<DismissAffordance>`, `<CtaButton>`, `<QuickReply>`
- Build `<ActivationCard>`, `<WizardQuestion>`, `<AutoFireBadge>`, `<CsatBar>`
- Wire the **state machine in Zustand** — every user input transitions state and returns the next assistant message synchronously (no server, no streaming yet)
- Pre-canned templates returned as one big string, not streamed

**Done when:** the entire script in §3.2 runs end-to-end from a single browser tab, instant responses, no API calls.

### Phase 2 — Add streaming + polish the work moment (0.75 day)

- Add `app/api/respond/route.ts` — accepts the current state + thread, returns a `ReadableStream` that chunks the next assistant message word-by-word with ~30ms gaps
- Add `app/api/reset/route.ts` — `+ New chat` calls this then clears Zustand
- Replace synchronous returns in the store with `fetch('/api/respond')` + a `<StreamingOutput>` component that appends tokens as they arrive
- The streaming should only be visually noticeable on the **`WORKING_*`** states — wizard answers can return whole strings (smaller payload)
- Add a typing-cursor block (`▍`) at the end of the in-flight bubble while streaming

**Done when:** Turn 1 build → wizard questions appear instantly, then "Working on your slides now…" → output streams word-by-word over ~3 seconds → CSAT bar appears. Turn 2 → AutoFireBadge → output streams → CSAT.

### Phase 3 — Dismiss affordances + reset + ship (0.5 day)

- `<DismissAffordance>`: `×` in top-right of the activation card and CSAT bar; click = dismiss; long-press (≥600ms) = "Never for this" toast (purely cosmetic in MVP)
- Keyboard equivalent for long-press: `Shift+Esc` while focused on a brand bubble
- `+ New chat` clears thread + skill + csatLog and returns to `IDLE`
- Empty-state copy on the first `/chat` paint: a faint placeholder in the composer ("Try: 'make slides for the launch announcement'")
- WCAG AA contrast pass; tab order; focus rings
- Loom demo (60–90 sec) — fresh chat → build → fire → fire again → reset
- Vercel production deploy + custom domain (e.g. `skill-genome.vercel.app`)
- Append production URL to [`attempt_2/submission_checklist.md`](../attempt_2/submission_checklist.md)

**Done when:** the production URL renders identically on a cold load in incognito; the Loom demo plays the full loop in one take.

---

## 6. Acceptance criteria

- [ ] One route only (`/chat`); `/` redirects to it.
- [ ] First user query in a fresh chat triggers the activation card.
- [ ] Build wizard runs as 3 inline Q&A turns: **name → requirements → auto-fire pref**.
- [ ] After the wizard, Claude streams a realistic pre-canned output word-by-word.
- [ ] CSAT bar appears after the stream completes; vote logs to `lib/store` and persists in the thread.
- [ ] **Second query in the same chat** shows `✓ <skill> fired (auto)`, streams output, asks for CSAT — **no wizard repeat**.
- [ ] `× ` dismiss closes the activation card without entering the wizard.
- [ ] `+ New chat` in the TopBar fully resets state.
- [ ] Default template is `slide-builder`; queries containing `email` or `code` route to `email-polisher` / `code-reviewer`.
- [ ] Lighthouse Accessibility ≥ 95 on `/chat`.
- [ ] Production URL deploys cleanly to Vercel from `main`.

---

## 7. Open decisions

These don't block scaffolding (Phase 0–1) but should be settled before Phase 2.

1. **Streaming chunk size & cadence** — word-by-word at ~30ms gaps (snappy) vs character-by-character at ~10ms (more "typing"-like). Word-by-word is my recommendation; matches Claude's actual feel.
2. **Should the second query trigger always**, or only if its keyword still matches the saved Skill's template? MVP can be "always fires" (simpler); slightly more honest is "only if router still matches the template, otherwise normal answer". I lean **always fires** for the MVP demo to keep the loop tight.
3. **Edit Skill button on the CSAT bar** — does it open a tiny inline editor (free-form text) or a no-op tooltip ("MVP: edit coming soon")? No-op is faster; inline editor adds ~2 hours.
4. **Custom domain** — keep `skill-genome-app-*.vercel.app`, or set up a vanity subdomain like `skill-genome.aravind.dev`?
5. **Persist mock state across reloads** via `localStorage`, or always reset on refresh? Resetting keeps the Loom demo deterministic; persisting is friendlier if a mentor wants to come back to it later.
