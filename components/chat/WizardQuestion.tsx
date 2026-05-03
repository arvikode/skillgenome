'use client';

import { useState } from 'react';
import { CtaButton } from '@/components/primitives/CtaButton';
import { QuickReply } from '@/components/primitives/QuickReply';
import { useChat } from '@/lib/store';

export function WizardName({ suggestion }: { suggestion: string }) {
  const send = useChat((s) => s.sendUserMessage);
  const state = useChat((s) => s.state);
  const disabled = state !== 'BUILDING_NAME';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <QuickReply
        onClick={() => void send(suggestion)}
        disabled={disabled}
        aria-label={`Use suggested name ${suggestion}`}
      >
        Use <code className="ml-1 font-mono text-[13px]">{suggestion}</code>
      </QuickReply>
      <span className="text-xs text-mute">
        …or type your own name in the composer below.
      </span>
    </div>
  );
}

export function WizardReqs() {
  const send = useChat((s) => s.sendUserMessage);
  const state = useChat((s) => s.state);
  const disabled = state !== 'BUILDING_REQS';

  const examples = [
    '5 sections, brand fonts, dark mode',
    'Concise, factual, table format',
    'Polished, friendly tone, ≤120 words',
  ];

  return (
    <div className="flex flex-wrap gap-1.5">
      {examples.map((ex) => (
        <QuickReply
          key={ex}
          onClick={() => void send(ex)}
          disabled={disabled}
          aria-label={`Use example: ${ex}`}
        >
          {ex}
        </QuickReply>
      ))}
    </div>
  );
}

export function WizardAutoFire() {
  const pick = useChat((s) => s.pickAutoFire);
  const state = useChat((s) => s.state);
  const disabled = state !== 'BUILDING_AUTOFIRE';
  const [chosen, setChosen] = useState<'auto' | 'ask' | null>(null);

  const select = (v: 'auto' | 'ask') => {
    setChosen(v);
    void pick(v === 'auto');
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <CtaButton
        onClick={() => select('auto')}
        disabled={disabled}
        variant={chosen === 'auto' ? 'green' : 'primary'}
      >
        ● Auto-fire silently
      </CtaButton>
      <CtaButton
        onClick={() => select('ask')}
        disabled={disabled}
        variant={chosen === 'ask' ? 'green' : 'ghost'}
      >
        ○ Ask first
      </CtaButton>
      <span className="text-xs text-mute">Recommended: Auto-fire silently when confidence ≥ 85%.</span>
    </div>
  );
}
