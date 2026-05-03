'use client';

import { create } from 'zustand';
import type { ConvState, CsatEntry, Message, MessageAttachment, Skill, SkillTemplate, Vote } from './types';
import { routeFirstQuery } from './router';
import { chunkForStream, deckForFireIndex, streamTextFor } from './templates';
import { nowIso, uid } from './utils';

const STREAM_GAP_MS = 28;

interface ChatStore {
  state: ConvState;
  messages: Message[];
  skill: Skill | null;
  csatLog: CsatEntry[];
  /** Remembered after first query so wizard copy / templates can reference it. */
  pendingTopic: string | null;
  /** Total times the user's saved Skill has fired in this session (incl. first). */
  fireCount: number;

  // actions
  reset: () => void;
  sendUserMessage: (text: string) => Promise<void>;
  acceptActivation: () => Promise<void>;
  declineActivation: () => void;
  pickAutoFire: (autoFire: boolean) => Promise<void>;
  voteCsat: (turnId: string, vote: Vote) => void;
  dismissMessage: (id: string) => void;
}

const initialAssistantGreeting = (): Message => ({
  id: uid('m'),
  kind: 'assistant',
  text:
    "Hi — I'm Claude. Ask me anything, or try a sample like \"make slides for the launch announcement\" to see Skill Genome in action.",
  createdAt: nowIso(),
});

export const useChat = create<ChatStore>((set, get) => ({
  state: 'IDLE',
  messages: [initialAssistantGreeting()],
  skill: null,
  csatLog: [],
  pendingTopic: null,
  fireCount: 0,

  reset: () => {
    set({
      state: 'IDLE',
      messages: [initialAssistantGreeting()],
      skill: null,
      csatLog: [],
      pendingTopic: null,
      fireCount: 0,
    });
    if (typeof window !== 'undefined') {
      void fetch('/api/reset', { method: 'POST' }).catch(() => {});
    }
  },

  sendUserMessage: async (text: string) => {
    const trimmed = text.trim();
    if (trimmed.length === 0) return;

    const state = get().state;
    pushUser(set, trimmed);

    switch (state) {
      case 'IDLE': {
        const route = routeFirstQuery(trimmed);
        set({ pendingTopic: route.topic });
        await streamAssistant(set, {
          kind: 'brand',
          text: `\u2737 I notice this is something you might do often — you've sent a similar prompt before.\n\nWant me to save it as a Skill so it gets easier next time?`,
          attachment: { type: 'activation' },
          dismissible: true,
        });
        set({ state: 'ACTIVATION_OFFERED' });
        return;
      }

      case 'ACTIVATION_OFFERED': {
        await get().acceptActivation();
        return;
      }

      case 'BUILDING_NAME': {
        const name = sanitizeSkillName(trimmed) || skillNameSuggestion(get);
        const skillStub: Skill = {
          name,
          template: routeFirstQuery(get().pendingTopic ?? '').template,
          requirements: '',
          autoFire: true,
          createdAt: nowIso(),
        };
        set({ skill: skillStub });
        await streamAssistant(set, {
          kind: 'assistant',
          text: `Got it — \`${name}\`. Anything important about how you like these done? (e.g., format, tone, length — one sentence is fine.)`,
          attachment: { type: 'wizardReqs' },
        });
        set({ state: 'BUILDING_REQS' });
        return;
      }

      case 'BUILDING_REQS': {
        const skill = get().skill;
        if (skill) set({ skill: { ...skill, requirements: trimmed } });
        await streamAssistant(set, {
          kind: 'assistant',
          text: `Last thing — when this comes up again, should I auto-fire silently, or ask you first?`,
          attachment: { type: 'wizardAutoFire' },
        });
        set({ state: 'BUILDING_AUTOFIRE' });
        return;
      }

      case 'BUILDING_AUTOFIRE': {
        const wantsAsk = /\b(ask|prompt|confirm|first)\b/i.test(trimmed);
        await get().pickAutoFire(!wantsAsk);
        return;
      }

      case 'CSAT_FIRST':
      case 'CSAT_FIRED':
      case 'READY':
      case 'DECLINED': {
        await runFireOrPlainResponse(set, get);
        return;
      }

      // During WORKING_* the composer is disabled; this case is a no-op safety net.
      default:
        return;
    }
  },

  acceptActivation: async () => {
    if (get().state !== 'ACTIVATION_OFFERED') return;
    const suggestion = skillNameSuggestion(get);
    await streamAssistant(set, {
      kind: 'assistant',
      text: `Great. What should I call this Skill?`,
      attachment: { type: 'wizardName', suggestion },
    });
    set({ state: 'BUILDING_NAME' });
  },

  declineActivation: () => {
    if (get().state !== 'ACTIVATION_OFFERED') return;
    set((s) => ({
      messages: s.messages.map((m) =>
        m.attachment?.type === 'activation' ? { ...m, dismissed: true } : m,
      ),
      state: 'DECLINED',
    }));
    void runFireOrPlainResponse(set, get, /*plain*/ true);
  },

  pickAutoFire: async (autoFire: boolean) => {
    const skill = get().skill;
    if (skill) set({ skill: { ...skill, autoFire } });
    const cta = autoFire ? 'auto-fire silently' : 'ask first';

    await streamAssistant(set, {
      kind: 'success',
      text: `\u2713 Skill saved: \`${skill?.name ?? 'unnamed'}\`. Next time, I'll ${cta}.\n\nWorking on your request now…`,
    });
    set({ state: 'WORKING_FIRST' });

    await deliverSkillResult(set, get, /*isFirstFire*/ true);

    const turnId = uid('t');
    set((s) => ({
      messages: [
        ...s.messages,
        {
          id: uid('m'),
          kind: 'assistant',
          text: 'How did I do?',
          attachment: { type: 'csat', turnId },
          createdAt: nowIso(),
        },
      ],
      state: 'CSAT_FIRST',
    }));
  },

  voteCsat: (turnId: string, vote: Vote) => {
    set((s) => ({
      messages: s.messages.map((m) => {
        if (m.attachment?.type === 'csat' && m.attachment.turnId === turnId) {
          return { ...m, attachment: { ...m.attachment, voted: vote } };
        }
        return m;
      }),
      csatLog: [...s.csatLog, { turnId, vote, votedAt: nowIso() }],
      state: s.state === 'CSAT_FIRST' || s.state === 'CSAT_FIRED' ? 'READY' : s.state,
    }));
  },

  dismissMessage: (id: string) => {
    set((s) => ({
      messages: s.messages.map((m) => (m.id === id ? { ...m, dismissed: true } : m)),
    }));
    if (get().state === 'ACTIVATION_OFFERED') {
      get().declineActivation();
    }
  },
}));

// ────────────────────────────────────────────────────────────────────
// Internals
// ────────────────────────────────────────────────────────────────────

function pushUser(set: SetFn, text: string) {
  set((s) => ({
    messages: [
      ...s.messages,
      { id: uid('m'), kind: 'user', text, createdAt: nowIso() },
    ],
  }));
}

function skillNameSuggestion(get: () => ChatStore): string {
  const topic = get().pendingTopic ?? '';
  return routeFirstQuery(topic).suggestedName;
}

function sanitizeSkillName(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9-\s]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 40);
}

/**
 * Append an assistant bubble and stream its text in word-by-word.
 * Used for short, locally-known messages (greetings, wizard prompts,
 * confirmations). Heavy template responses go through streamFromServer.
 */
async function streamAssistant(
  set: SetFn,
  init: Omit<Message, 'id' | 'createdAt' | 'streaming' | 'text'> & { text: string },
) {
  const id = uid('m');
  const fullText = init.text;
  set((s) => ({
    messages: [
      ...s.messages,
      { ...init, id, text: '', streaming: true, createdAt: nowIso() },
    ],
  }));

  const chunks = chunkForStream(fullText);
  let acc = '';
  for (const chunk of chunks) {
    acc += chunk;
    await sleep(STREAM_GAP_MS);
    set((s) => ({
      messages: s.messages.map((m) => (m.id === id ? { ...m, text: acc } : m)),
    }));
  }
  set((s) => ({
    messages: s.messages.map((m) => (m.id === id ? { ...m, streaming: false } : m)),
  }));
}

/**
 * Deliver a Skill result: stream the chat-line from /api/respond, then attach
 * the artifact preview card. Increments fireCount so the next fire picks the
 * next deck fixture in the rotation.
 */
async function deliverSkillResult(
  set: SetFn,
  get: () => ChatStore,
  _isFirstFire: boolean,
) {
  const skill = get().skill;
  if (!skill) return;

  const fireIdx = get().fireCount;
  const previewAttachment = buildPreviewAttachment(skill.template, fireIdx);
  const deckSlugForServer =
    skill.template === 'slide-builder' ? deckForFireIndex(fireIdx).slug : undefined;

  const messageId = await streamFromServer(set, skill.template, deckSlugForServer);

  if (previewAttachment && messageId) {
    set((s) => ({
      messages: s.messages.map((m) =>
        m.id === messageId ? { ...m, attachment: previewAttachment } : m,
      ),
    }));
  }
  set((s) => ({ fireCount: s.fireCount + 1 }));
}

function buildPreviewAttachment(
  template: SkillTemplate,
  fireIdx: number,
): MessageAttachment | null {
  if (template !== 'slide-builder') return null;
  const deck = deckForFireIndex(fireIdx);
  return {
    type: 'preview',
    kind: 'deck',
    title: deck.filename,
    subtitle: deck.subtitle,
    href: `/preview/${deck.slug}`,
  };
}

/**
 * Streams a template response from POST /api/respond, appending tokens to a
 * fresh assistant bubble as they arrive. Returns the message id of the new
 * bubble (or null on failure) so the caller can attach an artifact afterwards.
 * Falls back to in-process chunking if the network is unreachable.
 */
async function streamFromServer(
  set: SetFn,
  template: SkillTemplate,
  deckSlug?: string,
): Promise<string | null> {
  const id = uid('m');
  set((s) => ({
    messages: [
      ...s.messages,
      { id, kind: 'assistant', text: '', streaming: true, createdAt: nowIso() },
    ],
  }));

  let res: Response;
  try {
    res = await fetch('/api/respond', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ template, deckSlug }),
    });
  } catch {
    await fallbackInProcessStream(set, id, template, deckSlug);
    return id;
  }

  if (!res.ok || !res.body) {
    await fallbackInProcessStream(set, id, template, deckSlug);
    return id;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let acc = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      acc += chunk;
      set((s) => ({
        messages: s.messages.map((m) => (m.id === id ? { ...m, text: acc } : m)),
      }));
    }
    const tail = decoder.decode();
    if (tail) {
      acc += tail;
      set((s) => ({
        messages: s.messages.map((m) => (m.id === id ? { ...m, text: acc } : m)),
      }));
    }
  } catch {
    await fallbackInProcessStream(set, id, template, deckSlug);
  } finally {
    set((s) => ({
      messages: s.messages.map((m) => (m.id === id ? { ...m, streaming: false } : m)),
    }));
  }
  return id;
}

async function fallbackInProcessStream(
  set: SetFn,
  id: string,
  template: SkillTemplate,
  deckSlug?: string,
) {
  const fullText = streamTextFor(template, deckSlug);
  const chunks = chunkForStream(fullText);
  let acc = '';
  for (const chunk of chunks) {
    acc += chunk;
    await sleep(STREAM_GAP_MS);
    set((s) => ({
      messages: s.messages.map((m) => (m.id === id ? { ...m, text: acc } : m)),
    }));
  }
  set((s) => ({
    messages: s.messages.map((m) => (m.id === id ? { ...m, streaming: false } : m)),
  }));
}

/**
 * Runs on subsequent user queries (state === READY/CSAT_*) OR on the DECLINED path.
 * If the user has an active skill, show an auto-fire badge then deliver the result.
 * If the user declined Skill Genome, stream a plain template-style answer.
 */
async function runFireOrPlainResponse(
  set: SetFn,
  get: () => ChatStore,
  plainOnly: boolean = false,
) {
  const skill = get().skill;

  if (skill && !plainOnly) {
    const confidence = 88 + Math.floor(Math.random() * 8); // 88-95
    set((s) => ({
      messages: [
        ...s.messages,
        {
          id: uid('m'),
          kind: 'success',
          text: `\u2713 \`${skill.name}\` Skill fired (${confidence}% confidence)`,
          attachment: { type: 'autoFireBadge', skillName: skill.name, confidence },
          createdAt: nowIso(),
        },
      ],
      state: 'WORKING_FIRED',
    }));

    await sleep(220);
    await deliverSkillResult(set, get, /*isFirstFire*/ false);

    const csatTurn = uid('t');
    set((s) => ({
      messages: [
        ...s.messages,
        {
          id: uid('m'),
          kind: 'assistant',
          text: 'How did I do?',
          attachment: { type: 'csat', turnId: csatTurn },
          createdAt: nowIso(),
        },
      ],
      state: 'CSAT_FIRED',
    }));
    return;
  }

  // DECLINED or no skill — plain answer using the inferred template.
  const template = routeFirstQuery(get().pendingTopic ?? '').template;
  await streamAssistant(set, {
    kind: 'assistant',
    text: streamTextFor(template),
  });
  set({ state: 'DECLINED' });
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

// Zustand's set type narrowed for ergonomics.
type SetFn = (
  partial:
    | Partial<ChatStore>
    | ((state: ChatStore) => Partial<ChatStore>),
) => void;
