'use client';

import { useEffect, useRef } from 'react';
import { ActivationCard } from './ActivationCard';
import { ChatBubble } from './ChatBubble';
import { CsatBar } from './CsatBar';
import { DismissAffordance } from './DismissAffordance';
import { PreviewCard } from './PreviewCard';
import { WizardAutoFire, WizardName, WizardReqs } from './WizardQuestion';
import { useChat } from '@/lib/store';
import type { Message } from '@/lib/types';

export function ChatThread() {
  const messages = useChat((s) => s.messages);
  const dismissMessage = useChat((s) => s.dismissMessage);
  const endRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll on new messages and on streaming updates.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  return (
    <div className="scroll-pane mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 pb-6 pt-6">
      {messages.map((m) => (
        <ChatBubble
          key={m.id}
          kind={m.kind}
          dismissed={m.dismissed}
          caret={m.streaming}
          dismissAffordance={
            m.dismissible && !m.dismissed ? (
              <DismissAffordance
                onDismiss={() => dismissMessage(m.id)}
                neverLabel="Never for this kind of prompt"
              />
            ) : undefined
          }
          attachment={renderAttachment(m)}
        >
          {m.text || (m.streaming ? <span className="opacity-60">…</span> : '')}
        </ChatBubble>
      ))}
      <div ref={endRef} aria-hidden />
    </div>
  );
}

function renderAttachment(m: Message) {
  if (!m.attachment || m.dismissed) return null;
  switch (m.attachment.type) {
    case 'activation':
      return <ActivationCard />;
    case 'wizardName':
      return <WizardName suggestion={m.attachment.suggestion} />;
    case 'wizardReqs':
      return <WizardReqs />;
    case 'wizardAutoFire':
      return <WizardAutoFire />;
    case 'csat':
      return <CsatBar turnId={m.attachment.turnId} voted={m.attachment.voted} />;
    case 'autoFireBadge':
      return null; // styling is on the bubble itself
    case 'preview':
      return (
        <PreviewCard
          kind={m.attachment.kind}
          title={m.attachment.title}
          subtitle={m.attachment.subtitle}
          href={m.attachment.href}
        />
      );
    default:
      return null;
  }
}
