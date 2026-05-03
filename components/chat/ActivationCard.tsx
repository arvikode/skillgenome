'use client';

import { CtaButton } from '@/components/primitives/CtaButton';
import { useChat } from '@/lib/store';

export function ActivationCard() {
  const accept = useChat((s) => s.acceptActivation);
  const decline = useChat((s) => s.declineActivation);
  const state = useChat((s) => s.state);
  const disabled = state !== 'ACTIVATION_OFFERED';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <CtaButton
        onClick={() => void accept()}
        disabled={disabled}
        variant="primary"
        aria-label="Yes, build a Skill"
      >
        Yes, build it
      </CtaButton>
      <CtaButton
        onClick={() => decline()}
        disabled={disabled}
        variant="ghost"
        aria-label="Not now"
      >
        Not now
      </CtaButton>
      <span className="text-xs text-mute">
        Triggers on the 3rd matching prompt within 7d (simulated here on the 1st).
      </span>
    </div>
  );
}
