import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { tierStyles, revealVariants, updatedPulseVariant, EASE } from '../tokens';
import { Skeleton } from '../utils';
import type { StatefulProps } from '../types';

export interface MissionCardProps extends StatefulProps {
  label: string;
  rationale: string;
  /** e.g. "Stable since trip start" */
  stableSince: string;
  icon?: React.ReactNode;
}

/**
 * Mission is never recomputed on a timer — it only re-evaluates when a new
 * signal arrives. On `updated`, it shows a one-frame "re-confirmed" check
 * rather than changing its label. That's the entire proof of stability:
 * you watch it get re-checked and stay the same.
 */
export function MissionCard({
  label,
  rationale,
  stableSince,
  icon,
  state = 'success',
  className = '',
}: MissionCardProps) {
  const t = tierStyles.mission;
  const pulse = updatedPulseVariant(t.stroke);

  if (state === 'loading') {
    return (
      <div className={`rounded-2xl border ${t.border} ${t.bg} p-4 ${className}`}>
        <Skeleton className="mb-3 h-4 w-24" />
        <Skeleton className="mb-2 h-6 w-40" />
        <Skeleton className="h-3 w-52" />
      </div>
    );
  }

  const content = (
    <div className={`rounded-2xl border ${t.border} ${t.bg} p-4`}>
      <div className="mb-2 flex items-center justify-between">
        <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide ${t.text}`}>
          {icon}
          Mission
        </span>
        <AnimatePresence mode="wait">
          {state === 'updated' ? (
            <motion.span
              key="reconfirmed"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE }}
              className="flex items-center gap-1 text-[11px] font-medium text-emerald-600"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Re-confirmed
            </motion.span>
          ) : (
            <span className={`text-[11px] ${t.text}`}>{stableSince}</span>
          )}
        </AnimatePresence>
      </div>

      <div className={`text-xl font-semibold ${t.textStrong}`}>{label}</div>
      <p className="mt-1 text-sm leading-snug text-slate-500">{rationale}</p>
    </div>
  );

  return (
    <motion.div
      className={className}
      variants={state === 'animated' ? revealVariants : pulse}
      initial={state === 'animated' ? 'hidden' : false}
      animate={state === 'animated' ? 'visible' : state === 'updated' ? 'updated' : 'success'}
    >
      {content}
    </motion.div>
  );
}
