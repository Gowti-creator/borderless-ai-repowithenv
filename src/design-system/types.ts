/**
 * Shared types for the Borderless AI Enterprise Experience Orchestrator
 * design system. No business logic lives here — only the vocabulary every
 * component shares.
 */

/**
 * The four states every component in this system must support.
 *
 *  - loading   Content not yet resolved. Renders a skeleton / shimmer.
 *  - animated  Actively entering the screen for the first time (reveal).
 *  - success   Settled, static, fully rendered. The resting state.
 *  - updated   Content just changed because a new signal arrived.
 *              Renders a brief, unmistakable emphasis pulse, then settles
 *              back to `success`. This is what makes "Mission stayed
 *              stable" or "Intent just changed" visible without a caption.
 */
export type ComponentState = 'loading' | 'animated' | 'success' | 'updated';

/**
 * The trust-tier color system. Every surface in the product belongs to
 * exactly one tier, and the tier — not the component — decides the color.
 *
 *  - signal        Raw, unprocessed fact from a connected source. Neutral.
 *  - mission       The long-term objective. Stable. Never recomputed live.
 *  - intent        The short-term, continuously-inferred goal. Synthetic.
 *  - contentstack  Anything sourced from Contentstack. Trusted, not
 *                  generated — this is the only tier allowed to claim
 *                  "this is real content," and it's reserved exclusively
 *                  for CMS-sourced material.
 */
export type Tier = 'signal' | 'mission' | 'intent' | 'contentstack';

export interface StatefulProps {
  state?: ComponentState;
  className?: string;
}

export type SignalStatus = 'live' | 'connected' | 'idle' | 'new';

export interface TierStyle {
  text: string;
  textStrong: string;
  bg: string;
  bgSolid: string;
  border: string;
  ring: string;
  dot: string;
  glow: string;
  stroke: string; // hex, for SVG strokes where a class won't do
}
