/**
 * Data NOT owned by the Scenario Engine — Trust and Suggestions aren't
 * part of the seven-dimension contract (Signals, Mission, Intent, Query,
 * Shelf, Reasoning, Confidence), so they stay constant across scenarios.
 */

export const TRUST_BADGES = [
  { label: 'AES-256-GCM', tone: 'positive' as const },
  { label: 'GDPR Ready', tone: 'positive' as const },
  { label: 'Consent Granted', tone: 'positive' as const },
  { label: 'Minimum data used', tone: 'neutral' as const },
];

export const TRUST_DETAIL = [
  { label: 'Session encryption', value: 'AES-256-GCM' },
  { label: 'Model routing', value: 'EU · APAC' },
  { label: 'Personal data', value: 'Minimum required' },
  { label: 'Data retention', value: '30 days' },
  { label: 'Identity', value: 'Verified · Passport + Face' },
];

export interface SuggestionDef {
  id: string;
  text: string;
}

export const SUGGESTIONS: SuggestionDef[] = [
  { id: 's1', text: 'Complete online check-in for AI 3096' },
  { id: 's2', text: 'Download an offline Tokyo metro map' },
  { id: 's3', text: 'Pre-book your airport transfer' },
  { id: 's4', text: 'Add Japanese emergency phrases to your wallet' },
];
