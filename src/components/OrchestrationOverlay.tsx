import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ContentstackQueryPanel, EASE } from '../design-system';
import type { ComponentState } from '../design-system';
import type { CascadeTarget } from '../engine/types';
import { CheckIcon } from '../icons';

export interface OrchestrationModulePreview {
  id: string;
  icon: React.ReactNode;
  title: string;
}

export interface OrchestrationOverlayProps {
  open: boolean;
  activeTarget: CascadeTarget | null;
  scenarioLabel: string;
  query: { contentType: string; locale: string; filters: Record<string, string | number> };
  queryState: ComponentState;
  modules: OrchestrationModulePreview[];
}

interface StepDef {
  id: string;
  label: string;
  targets: CascadeTarget[];
}

const STEPS: StepDef[] = [
  { id: 'signal', label: 'New signal received', targets: ['signals'] },
  { id: 'mission', label: 'Mission verified', targets: ['mission'] },
  { id: 'intent', label: 'Intent updated', targets: ['intent'] },
  { id: 'query', label: 'Generating Contentstack query', targets: ['query'] },
  { id: 'modules', label: 'Fetching trusted modules', targets: ['shelf'] },
  { id: 'experience', label: 'Experience updated', targets: ['reasoning', 'confidence'] },
];

function stepIndexForTarget(target: CascadeTarget | null): number {
  if (!target) return -1;
  return STEPS.findIndex((s) => s.targets.includes(target));
}

/** Small rotating ring used for the currently-active step. */
function Spinner() {
  return (
    <motion.span
      className="block h-3.5 w-3.5 rounded-full border-2 border-violet-200 border-t-violet-600"
      animate={{ rotate: 360 }}
      transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }}
    />
  );
}

export function OrchestrationOverlay({
  open,
  activeTarget,
  scenarioLabel,
  query,
  queryState,
  modules,
}: OrchestrationOverlayProps) {
  const currentIndex = stepIndexForTarget(activeTarget);

  // Purely cosmetic: give the final step a moment to show its own
  // checkmark before the whole card fades out, rather than vanishing
  // mid-spin.
  const [finalChecked, setFinalChecked] = useState(false);
  useEffect(() => {
    if (currentIndex === STEPS.length - 1) {
      const t = setTimeout(() => setFinalChecked(true), 180);
      return () => clearTimeout(t);
    }
    setFinalChecked(false);
  }, [currentIndex]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="orchestration"
          initial={{ opacity: 0, y: -10, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.98 }}
          transition={{ duration: 0.28, ease: EASE }}
          className="fixed left-1/2 top-24 z-50 w-[420px] -translate-x-1/2 rounded-2xl border border-slate-200 bg-white/97 p-4 shadow-2xl backdrop-blur"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-violet-600">
              <motion.span
                className="h-1.5 w-1.5 rounded-full bg-violet-500"
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1.1, repeat: Infinity }}
              />
              AI Orchestration
            </span>
            <span className="text-[11px] font-medium text-slate-400">{scenarioLabel}</span>
          </div>

          <div className="flex flex-col">
            {STEPS.map((step, i) => {
              const isLast = i === STEPS.length - 1;
              const done = i < currentIndex || (isLast && finalChecked && i === currentIndex);
              const active = i === currentIndex && !done;
              const pending = i > currentIndex;

              return (
                <div key={step.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <motion.div
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                        done
                          ? 'bg-violet-600'
                          : active
                          ? 'border-2 border-violet-300 bg-white'
                          : 'border border-slate-200 bg-slate-50'
                      }`}
                      animate={done ? { scale: [0.7, 1.08, 1] } : {}}
                      transition={{ duration: 0.3, ease: EASE }}
                    >
                      {done ? (
                        <CheckIcon size={11} />
                      ) : active ? (
                        <Spinner />
                      ) : (
                        <span className="text-[9px] font-semibold text-slate-300">{i + 1}</span>
                      )}
                    </motion.div>
                    {!isLast && (
                      <div
                        className={`my-0.5 w-px flex-1 transition-colors duration-300 ${
                          i < currentIndex ? 'bg-violet-300' : 'bg-slate-200'
                        }`}
                        style={{ minHeight: 14 }}
                      />
                    )}
                  </div>

                  <div className={`min-w-0 flex-1 ${isLast ? 'pb-0' : 'pb-2.5'}`}>
                    <span
                      className={`text-[12.5px] font-medium transition-colors duration-200 ${
                        pending ? 'text-slate-300' : done ? 'text-slate-500' : 'text-violet-700'
                      }`}
                    >
                      {step.label}
                    </span>

                    {step.id === 'query' && currentIndex >= 3 && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        transition={{ duration: 0.2, ease: EASE }}
                        className="mt-1.5 overflow-hidden"
                      >
                        <ContentstackQueryPanel
                          contentType={query.contentType}
                          locale={query.locale}
                          filters={query.filters}
                          state={i === currentIndex ? queryState : 'success'}
                          className="scale-[0.92] origin-top-left text-[10px]"
                        />
                      </motion.div>
                    )}

                    {step.id === 'modules' && currentIndex >= 4 && (
                      <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={{ visible: { transition: { staggerChildren: 0.07 } } }}
                        className="mt-1.5 flex flex-wrap gap-1"
                      >
                        {modules.map((m) => (
                          <motion.span
                            key={m.id}
                            variants={{
                              hidden: { opacity: 0, x: 14 },
                              visible: { opacity: 1, x: 0 },
                            }}
                            transition={{ duration: 0.22, ease: EASE }}
                            className="flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700"
                          >
                            <span className="flex h-3 w-3 items-center justify-center">{m.icon}</span>
                            {m.title}
                          </motion.span>
                        ))}
                      </motion.div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
