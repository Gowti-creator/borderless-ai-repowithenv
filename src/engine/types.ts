import type { ReactNode } from 'react';
import type { SignalStatus } from '../design-system';

export type ScenarioId =
  | 'preparing_journey'
  | 'flight_delayed'
  | 'landing'
  | 'reach_hotel'
  | 'find_food'
  | 'emergency';

/** A change to one raw signal's displayed status/detail. Overrides are
 *  cumulative — once applied they persist (a delayed flight stays
 *  delayed) rather than being a transient animation-only flourish. */
export interface SignalOverride {
  signalId: string;
  status: SignalStatus;
  detail: string;
}

export interface MissionSnapshot {
  label: string;
  rationale: string;
  /** How confident the engine is that Mission still holds. Independent of
   *  Intent's confidence — this is what lets Mission "change" (re-evaluate,
   *  its number can move) every scenario while its label stays put. */
  confidencePct: number;
}

export interface IntentSnapshot {
  label: string;
  tags: string[];
}

export interface QuerySnapshot {
  contentType: string;
  locale: string;
  filters: Record<string, string | number>;
}

export interface ModuleSnapshot {
  id: string;
  icon: ReactNode;
  title: string;
  description: string;
}

export interface ReasoningSnapshot {
  /** One sentence: why the engine concluded this Intent from these signals. */
  note: string;
}

/**
 * The full contract every scenario must satisfy. This is the single
 * source of truth the engine reads — nothing in the UI branches on
 * `scenario.id`, it only ever reads these seven fields.
 */
export interface ScenarioDefinition {
  id: ScenarioId;
  label: string;
  icon: ReactNode;
  toastMessage: string;
  toastTone: 'info' | 'warning';
  signalOverrides: SignalOverride[];
  mission: MissionSnapshot;
  intent: IntentSnapshot;
  confidence: number;
  query: QuerySnapshot;
  modules: ModuleSnapshot[];
  reasoning: ReasoningSnapshot;
}

/** The seven dimensions every scenario transition touches, in the exact
 *  order specified: Signals, Mission, Intent, Contentstack Query,
 *  Experience Shelf, Reasoning, Confidence. */
export type CascadeTarget = 'signals' | 'mission' | 'intent' | 'query' | 'shelf' | 'reasoning' | 'confidence';

export interface CascadeBeat {
  target: CascadeTarget;
  delayMs: number;
  durationMs: number;
}
