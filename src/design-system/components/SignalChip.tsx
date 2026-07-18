import React from 'react';
import { motion } from 'framer-motion';
import { tierStyles, EASE } from '../tokens';
import { Skeleton, PulseDot } from '../utils';
import type { SignalStatus, StatefulProps } from '../types';

export interface SignalChipProps extends StatefulProps {
  icon: React.ReactNode;
  label: string;
  status: SignalStatus;
  /** Optional short value, e.g. "09:35 tomorrow" */
  detail?: string;
}

const STATUS_LABEL: Record<SignalStatus, string> = {
  live: 'Live',
  connected: 'Connected',
  idle: 'Idle',
  new: 'New',
};

const STATUS_DOT: Record<SignalStatus, string> = {
  live: 'bg-emerald-500',
  connected: 'bg-slate-400',
  idle: 'bg-slate-300',
  new: 'bg-violet-500',
};

/**
 * Raw signals never carry AI's colors (violet/amber/green) — they're
 * always slate, so the eye can instantly tell "fact" from "inference."
 * The one exception is the status dot, which briefly turns violet when a
 * signal is marked `new`, foreshadowing that it's about to affect Intent.
 */
export function SignalChip({
  icon,
  label,
  status,
  detail,
  state = 'success',
  className = '',
}: SignalChipProps) {
  const t = tierStyles.signal;

  if (state === 'loading') {
    return (
      <div className={`flex items-center gap-2 rounded-lg border ${t.border} bg-white px-2.5 py-2 ${className}`}>
        <Skeleton className="h-4 w-4 rounded" />
        <Skeleton className="h-3 w-16" />
      </div>
    );
  }

  return (
    <motion.div
      className={`flex items-center gap-2 rounded-lg border ${t.border} bg-white px-2.5 py-2 ${className}`}
      initial={state === 'animated' ? { opacity: 0, x: -6 } : false}
      animate={{
        opacity: 1,
        x: 0,
        borderColor: state === 'updated' ? '#c4b5fd' : '#e2e8f0',
      }}
      transition={{ duration: 0.3, ease: EASE }}
    >
      <span className="flex h-4 w-4 items-center justify-center text-slate-400">{icon}</span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-xs font-medium text-slate-600">{label}</div>
        {detail && <div className="truncate text-[10px] text-slate-400">{detail}</div>}
      </div>
      <div className="flex items-center gap-1">
        <PulseDot colorClass={STATUS_DOT[status]} ping={status === 'live' || status === 'new'} />
        <span className="text-[10px] text-slate-400">{STATUS_LABEL[status]}</span>
      </div>
    </motion.div>
  );
}
