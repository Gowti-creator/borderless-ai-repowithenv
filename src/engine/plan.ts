import type { CascadeBeat } from './types';

/**
 * Deterministic, side-effect-free schedule for a scenario transition.
 * `useScenarioEngine` is the only thing that turns this into real
 * `setTimeout`s — keeping the choreography itself trivially testable and
 * decoupled from React.
 *
 * Timed to land the six demo-facing steps — New signal received, Mission
 * verified, Intent updated, Generating Contentstack query, Fetching
 * trusted modules, Experience updated — in ~3 seconds. `shelf` starts
 * exactly when `query` ends, so modules never slide in mid-type.
 */
export function buildCascadePlan(): CascadeBeat[] {
  return [
    { target: 'signals', delayMs: 0, durationMs: 350 },
    { target: 'mission', delayMs: 350, durationMs: 350 },
    { target: 'intent', delayMs: 700, durationMs: 450 },
    { target: 'query', delayMs: 1150, durationMs: 800 },
    { target: 'shelf', delayMs: 1950, durationMs: 700 },
    { target: 'reasoning', delayMs: 2650, durationMs: 250 },
    { target: 'confidence', delayMs: 2700, durationMs: 300 },
  ];
}

export const CASCADE_TOTAL_MS = 3050;
