import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { tierStyles, EASE } from '../tokens';
import { Skeleton } from '../utils';
import { ConfidenceRing } from './ConfidenceRing';
import type { StatefulProps } from '../types';

export interface IntentCardProps extends StatefulProps {
  label: string;
  confidence: number;
  /** Short evidence tags, e.g. "Flight T-18h", "First visit · Japan" */
  supportingTags: string[];
  icon?: React.ReactNode;
}

/**
 * Intent is the one card in the system that's *supposed* to change
 * constantly. Unlike MissionCard's re-confirm tick, `updated` here swaps
 * the label and tags with a real crossfade — the label is allowed, and
 * expected, to be different every time you look.
 */
export function IntentCard({
  label,
  confidence,
  supportingTags,
  icon,
  state = 'success',
  className = '',
}: IntentCardProps) {
  const t = tierStyles.intent;

  if (state === 'loading') {
    return (
      <div className={`rounded-2xl border ${t.border} ${t.bg} p-4 ${className}`}>
        <Skeleton className="mb-3 h-4 w-20" />
        <Skeleton className="mb-3 h-7 w-48" />
        <div className="flex gap-2">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className={`rounded-2xl border ${t.border} ${t.bg} p-4 ${className}`}
      initial={state === 'animated' ? { opacity: 0, y: 8 } : false}
      animate={{
        opacity: 1,
        y: 0,
        boxShadow:
          state === 'updated'
            ? [`0 0 0 0 ${t.stroke}00`, `0 0 0 6px ${t.stroke}26`, `0 0 0 0 ${t.stroke}00`]
            : `0 0 0 0 ${t.stroke}00`,
      }}
      transition={{ duration: state === 'updated' ? 0.9 : 0.4, ease: EASE }}
    >
      <div className="mb-2 flex items-center justify-between">
        <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide ${t.text}`}>
          {icon}
          Intent · now
        </span>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: EASE }}
              className={`truncate text-xl font-semibold ${t.textStrong}`}
            >
              {label}
            </motion.div>
          </AnimatePresence>

          <AnimatePresence mode="popLayout">
            <motion.div layout className="mt-2 flex flex-wrap gap-1.5">
              {supportingTags.map((tag) => (
                <motion.span
                  key={tag}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2, ease: EASE }}
                  className="rounded-full border border-violet-200 bg-white px-2.5 py-0.5 text-[11px] text-violet-700"
                >
                  {tag}
                </motion.span>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        <ConfidenceRing
          value={confidence}
          tier="intent"
          size="sm"
          state={state === 'success' ? 'success' : 'updated'}
        />
      </div>
    </motion.div>
  );
}
