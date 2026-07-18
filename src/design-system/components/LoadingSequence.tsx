import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE } from '../tokens';
import type { StatefulProps } from '../types';

export interface LoadingSequenceStep {
  id: string;
  label: string;
}

export interface LoadingSequenceProps extends StatefulProps {
  steps: LoadingSequenceStep[];
  /** Ms spent on each step before advancing automatically. */
  stepDurationMs?: number;
  /** Called every time the active step changes, including the final "done". */
  onStepChange?: (index: number, step: LoadingSequenceStep) => void;
  /** Called once the sequence has moved past the last step. */
  onComplete?: () => void;
  /** Render prop: what to show for the currently active step. */
  children: (activeIndex: number, activeStep: LoadingSequenceStep) => React.ReactNode;
}

/**
 * Drives an "AI is thinking, here's the chain of reasoning" reveal — used
 * to auto-advance the pipeline spine (Signals -> Mission -> Intent -> Query
 * -> Modules) once on load, the way Perplexity narrates its own search
 * steps before landing on an answer.
 */
export function LoadingSequence({
  steps,
  stepDurationMs = 900,
  onStepChange,
  onComplete,
  children,
  state = 'animated',
  className = '',
}: LoadingSequenceProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (state !== 'animated') return;
    if (index >= steps.length - 1) {
      onComplete?.();
      return;
    }
    const id = setTimeout(() => {
      const next = index + 1;
      setIndex(next);
      onStepChange?.(next, steps[next]);
    }, stepDurationMs);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, state, stepDurationMs, steps]);

  if (state === 'loading') {
    return (
      <div className={`flex items-center gap-2 text-sm text-slate-400 ${className}`}>
        <span className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-slate-400"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1, repeat: Infinity, delay: i * 0.15, ease: EASE }}
            />
          ))}
        </span>
        Thinking…
      </div>
    );
  }

  const activeStep = steps[Math.min(index, steps.length - 1)];

  return (
    <div className={className}>
      {/* progress rail */}
      <div className="mb-3 flex items-center gap-1.5">
        {steps.map((s, i) => (
          <div
            key={s.id}
            className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
              i <= index ? 'bg-violet-500' : 'bg-slate-200'
            }`}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeStep.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25, ease: EASE }}
        >
          {children(index, activeStep)}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
