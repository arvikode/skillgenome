import type { SkillTemplate } from './types';

interface RouterMatch {
  template: SkillTemplate;
  suggestedName: string;
  topic: string;
}

const RULES: { keywords: RegExp; match: RouterMatch }[] = [
  {
    keywords: /\b(slide|deck|presentation|pitch)s?\b/i,
    match: { template: 'slide-builder', suggestedName: 'slide-builder', topic: 'slide-creation prompts' },
  },
  {
    keywords: /\b(email|reply|inbox|message|draft)s?\b/i,
    match: { template: 'email-polisher', suggestedName: 'email-polisher', topic: 'email-drafting prompts' },
  },
  {
    keywords: /\b(code|review|pr|diff|pull request|patch)s?\b/i,
    match: { template: 'code-reviewer', suggestedName: 'code-reviewer', topic: 'code-review prompts' },
  },
];

export function routeFirstQuery(query: string): RouterMatch {
  for (const rule of RULES) {
    if (rule.keywords.test(query)) return rule.match;
  }
  return {
    template: 'slide-builder',
    suggestedName: 'slide-builder',
    topic: 'slide-creation prompts',
  };
}
