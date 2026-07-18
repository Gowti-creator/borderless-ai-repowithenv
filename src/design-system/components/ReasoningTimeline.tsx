import React from 'react';
import { motion } from 'framer-motion';
import { tierStyles, EASE, staggerContainer, revealVariants } from '../tokens';
import { Skeleton } from '../utils';
import type { StatefulProps } from '../types';

export interface TimelineStage {
  id: string;
  label: string;
  sublabel?: string;
  status: 'done' | 'current' | 'upcoming';
}

export interface ReasoningTimelineProps extends StatefulProps {
  stages: TimelineStage[];
}

/**
 * This is the *history* of Intent values over the journey — distinct from
 * the pipeline spine, which shows the mechanism. Mission deliberately does
 * not appear here: it isn't a stage, it's the constant the stages happen
 * inside.
 */
export function ReasoningTimeline({ stages, state = 'success', className = '' }: ReasoningTimelineProps) {
  const t = tierStyles.intent;

  if (state === 'loading') {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-24 rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <motion.div
      className={`flex items-center ${className}`}
      variants={state === 'animated' ? staggerContainer : undefined}
      initial={state === 'animated' ? 'hidden' : false}
      animate={state === 'animated' ? 'visible' : undefined}
    >
      {stages.map((stage, i) => {
        const isCurrent = stage.status === 'current';
        const isDone = stage.status === 'done';
        return (
          <React.Fragment key={stage.id}>
            <motion.div
              variants={state === 'animated' ? revealVariants : undefined}
              className={`relative flex min-w-[112px] flex-col rounded-lg border px-3 py-2 ${
                isCurrent
                  ? `${t.border} ${t.bg}`
                  : isDone
                  ? 'border-slate-200 bg-white'
                  : 'border-slate-100 bg-slate-50'
              }`}
            >
              {isCurrent && (
                <span className="absolute -top-2 left-3 rounded-full bg-violet-600 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-white">
                  Now
                </span>
              )}
              <span
                className={`text-xs font-semibold ${
                  isCurrent ? t.textStrong : isDone ? 'text-slate-600' : 'text-slate-400'
                }`}
              >
                {stage.label}
              </span>
              {stage.sublabel && (
                <span className="text-[10px] text-slate-400">{stage.sublabel}</span>
              )}
            </motion.div>
            {i < stages.length - 1 && (
              <div className="mx-1 h-px w-6 flex-shrink-0 bg-slate-200" />
            )}
          </React.Fragment>
        );
      })}
    </motion.div>
  );
}
