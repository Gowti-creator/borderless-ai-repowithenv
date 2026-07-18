import type { Variants } from 'framer-motion';
import type { Tier, TierStyle } from './types';

/**
 * Linear/Apple-style deceleration curve. Used everywhere instead of
 * spring/bounce easing — this system never bounces.
 */
export const EASE = [0.16, 1, 0.3, 1] as const;

export const DURATION = {
  fast: 0.15,
  base: 0.25,
  slow: 0.4,
  reveal: 0.5,
} as const;

/**
 * The trust-tier palette. Deliberately restricted to Tailwind's default
 * slate / amber / violet / emerald scales so this drops into any Tailwind
 * project with zero theme extension.
 */
export const tierStyles: Record<Tier, TierStyle> = {
  signal: {
    text: 'text-slate-500',
    textStrong: 'text-slate-700',
    bg: 'bg-slate-50',
    bgSolid: 'bg-slate-400',
    border: 'border-slate-200',
    ring: 'ring-slate-300',
    dot: 'bg-slate-400',
    glow: 'shadow-slate-300/40',
    stroke: '#94a3b8',
  },
  mission: {
    text: 'text-amber-700',
    textStrong: 'text-amber-800',
    bg: 'bg-amber-50',
    bgSolid: 'bg-amber-500',
    border: 'border-amber-200',
    ring: 'ring-amber-300',
    dot: 'bg-amber-500',
    glow: 'shadow-amber-300/40',
    stroke: '#d97706',
  },
  intent: {
    text: 'text-violet-600',
    textStrong: 'text-violet-800',
    bg: 'bg-violet-50',
    bgSolid: 'bg-violet-500',
    border: 'border-violet-200',
    ring: 'ring-violet-300',
    dot: 'bg-violet-500',
    glow: 'shadow-violet-300/40',
    stroke: '#7c3aed',
  },
  contentstack: {
    text: 'text-emerald-600',
    textStrong: 'text-emerald-800',
    bg: 'bg-emerald-50',
    bgSolid: 'bg-emerald-500',
    border: 'border-emerald-200',
    ring: 'ring-emerald-300',
    dot: 'bg-emerald-500',
    glow: 'shadow-emerald-300/40',
    stroke: '#059669',
  },
};

/** Standard reveal: fade + rise, used on first mount / `animated` state. */
export const revealVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: DURATION.reveal, ease: EASE } },
  exit: { opacity: 0, y: -4, transition: { duration: DURATION.fast, ease: EASE } },
};

/** Stagger wrapper for lists of children using revealVariants. */
export const staggerContainer: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
};

/** Scale-in for badges/pills entering the screen. */
export const popVariants: Variants = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: { opacity: 1, scale: 1, transition: { duration: DURATION.base, ease: EASE } },
};

/**
 * The "updated" emphasis pulse. A ring of tier-colored light expands and
 * fades once. This is the entire visual vocabulary for "something just
 * changed because of a new signal."
 */
export function updatedPulseVariant(hex: string): Variants {
  return {
    updated: {
      boxShadow: [
        `0 0 0 0 ${hex}00`,
        `0 0 0 6px ${hex}26`,
        `0 0 0 0 ${hex}00`,
      ],
      transition: { duration: 0.9, ease: 'easeOut' },
    },
    success: { boxShadow: `0 0 0 0 ${hex}00` },
  };
}
