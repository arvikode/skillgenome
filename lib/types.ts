export type ConvState =
  | 'IDLE'
  | 'ACTIVATION_OFFERED'
  | 'DECLINED'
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
  /** True while the bubble is being streamed in. */
  streaming?: boolean;
  /** Slot for an inline interactive component (activation chips, wizard chips, csat bar, etc.). */
  attachment?: MessageAttachment;
  dismissible?: boolean;
  dismissed?: boolean;
  createdAt: string;
}

export type MessageAttachment =
  | { type: 'activation' }
  | { type: 'wizardName'; suggestion: string }
  | { type: 'wizardReqs' }
  | { type: 'wizardAutoFire' }
  | { type: 'csat'; turnId: string; voted?: Vote }
  | { type: 'autoFireBadge'; skillName: string; confidence: number }
  | {
      type: 'preview';
      kind: 'deck' | 'doc' | 'code';
      title: string;
      subtitle: string;
      href: string;
    };

export interface Skill {
  name: string;
  template: SkillTemplate;
  requirements: string;
  autoFire: boolean;
  createdAt: string;
}

export interface CsatEntry {
  turnId: string;
  vote: Vote;
  votedAt: string;
}
