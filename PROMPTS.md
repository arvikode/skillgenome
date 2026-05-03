# Skill Genome — Prompt Log

Every prompt I (the user) sent during this build session, in order, grouped by
intent. Verbatim wording preserved. Inline AskQuestion selections are listed
under each phase as `→ Selected:` lines (those came back as button-clicks, not
typed text).

---

## Phase 1 — Plan & scope

> **Intent:** Get a plan + design doc on paper before writing any code.
> Define stack, scope, and where the project lives.

### Prompt 1 · Kick off the plan

```
okay let's devise a plan to build the skill genome @attempt_2/build/stepbystep.html.
I want you to create a directory, create a .d file. It should containg over all
app description, user flow, architecture and phase by phase build steps.
```

### Prompt 2 · Stack + deploy target

```
i will deploy in vercel, you take the recommended stack
```

### Prompt 3 · Lock scope (AskQuestion answers)

> Asked: build target / feature scope / directory location.

- → Selected: **Everything** in the deck — slides 6, 7, and 8 (hero moments + intelligence + 5-step Compose & team sharing)
- → Selected: **`/skill-genome-app`** at the project root (peer to `attempt_2/`)

---

## Phase 2 — Implementation kickoff

> **Intent:** Hand off the plan to be executed end-to-end without re-asking.

### Prompt 4 · Build it

```
# Directory and file to create

Implement the plan as specified, it is attached for your reference. Do NOT edit
the plan file itself.

To-do's from the plan have already been created. Do not create them again.
Mark them as in_progress as you work, starting with the first one. Don't stop
until you have completed all the to-dos.
```

---

## Phase 3 — Re-plan against the new deck

> **Intent:** A newer deck (`stepbystep_gpt5.5_dashboard.html`) supersedes the
> original. Update `DESIGN.md` to reflect any deltas before more code is written.

### Prompt 5 · New deck, redo the plan

```
@gpt_5_5_out/stepbystep_gpt5.5_dashboard.html look at the deck and redo the
plan if there are any chages
```

---

## Phase 4 — MVP rescope

> **Intent:** Cut the scope hard. Drop everything that isn't the core
> "loop completes inside one chat" demo.

### Prompt 6 · The MVP narrative

```
this is a mvp so this is what I'm thinking of,

We should not build the whole vector db backend and prompt history and all.

Basically user will type any query you should kick off the skilgenome and guide
tuser to build the skill. After building the user should receive a success
message and the you have started working on the skill -> then complete the work
and show it is built -> Get csat. That is all that is needed. If the user send
another query in teh same session or chat you need to show that the skill was
triggered and complete the work then csat.

what do you think
```

### Prompt 7 · Lock the MVP shape (AskQuestion answers)

> Asked: how skill-building works / what "complete the work" means / what to
> drop from the original plan.

- → Selected: **Chat-driven** — keep skill-building inside the same thread (Q&A wizard)
- → Selected: **Streaming text** — the assistant streams realistic output word-by-word
- → Selected: **Drop all** other surfaces (Skills Health, Architecture page, etc.)

---

## Phase 5 — Build the MVP

> **Intent:** Execute the rewritten MVP plan.

### Prompt 8 · Go

```
build
```

---

## Phase 6 — UX refinement: template output

> **Intent:** The slide-builder template was dumping the entire deck outline
> into chat after the wizard finished — that felt verbose and stepped on the
> CSAT prompt.

### Prompt 9 · First refinement (too many follow-up questions)

```
you are asking too many questions right after 'Here's a 5-section deck draft,
brand fonts, dark-mode default.' the when user gives confirmatin just show here
is the deck.
```

### Prompt 10 · Verify in the browser

```
kickoff the app
```

### Prompt 11 · Second refinement (replace the wall of text with a preview link)

> Quoted the entire 5-section dump verbatim so I could see exactly what was
> still wrong.

```
you are saying the whole deck like this 'Here's a 5-section deck draft, brand
fonts, dark-mode default.

1. Opening — the launch in one line
   • Hook: what's new, why now
   • Audience: who this matters for
   • Tone: confident, not breathless

2. The problem we're solving
   • The gap before this launch existed
   • One concrete user moment that hurt
   • Quantified pain (a number, not an adjective)

3. What we built
   • The product in 7 words
   • One screenshot or motion clip
   • What it does that nothing else does

4. Why it works
   • The mechanism, not just the feature
   • Proof point: a metric, a quote, or a demo
   • What changes for the user this week

5. What's next
   • Roll-out plan + dates
   • How to follow along (link)
   • The single ask — share, click, or sign up

That's the deck.' you should just say here is your deck with a link to preview
```

---

## Phase 7 — Multi-fire parity + Q2 reference deck

> **Intent:** The first Skill fire showed a preview card; the second one
> didn't. Fix the regression and use a *different* reference deck on the
> second fire so the demo shows variety.

### Prompt 12 · Second fire is missing the preview link

> Sent with a screenshot of the second-fire chat bubbles for reference.

```
when you fire for the second time you are not giving a link to preview. Just
have some reference deck for Q2 Revenue.
```

---

## Phase 8 — Documentation

> **Intent:** Capture the prompt history for future reference / for the report.

### Prompt 13 · This file

```
prepare a .md file and give me all the prompts that I gave you in that file
structured with purpose
```

---

## Quick stats

| Phase | Prompts | Purpose                                  |
| ----- | ------- | ---------------------------------------- |
| 1     | 3       | Plan + stack + scope                     |
| 2     | 1       | Hand off implementation                  |
| 3     | 1       | Re-plan against newer deck               |
| 4     | 2       | Cut scope to MVP                         |
| 5     | 1       | Build the MVP                            |
| 6     | 3       | Tighten the template output              |
| 7     | 1       | Fix second-fire preview + Q2 deck        |
| 8     | 1       | Document the prompt history (this file) |
| **Total** | **13** |                                       |

> Auto-fired "Briefly inform the user about the task result…" notifications
> from completed background tasks are excluded — they were system-generated,
> not authored prompts.
