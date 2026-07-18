import React from 'react';
import { motion } from 'framer-motion';
import { EASE } from '../tokens';
import { Skeleton } from '../utils';
import type { StatefulProps } from '../types';

export interface Scenario {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

export interface ScenarioSwitcherProps extends StatefulProps {
  scenarios: Scenario[];
  activeId: string;
  onChange: (id: string) => void;
}

/**
 * The demo-critical control: switching scenarios simulates a new signal
 * arriving (e.g. "Landed at HND") and is what triggers the Signals -> Mission
 * -> Intent -> Query -> Modules cascade elsewhere on screen. This component
 * only renders the control — the cascade orchestration is app logic.
 */
export function ScenarioSwitcher({
  scenarios,
  activeId,
  onChange,
  state = 'success',
  className = '',
}: ScenarioSwitcherProps) {
  if (state === 'loading') {
    return <Skeleton className={`h-8 w-64 rounded-full ${className}`} />;
  }

  return (
    <div className={`inline-flex items-center gap-0.5 rounded-full border border-slate-200 bg-white p-0.5 ${className}`}>
      {scenarios.map((s) => {
        const isActive = s.id === activeId;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => onChange(s.id)}
            className="relative rounded-full px-3 py-1.5 text-xs font-medium text-slate-500 transition-colors data-[active=true]:text-white"
            data-active={isActive}
          >
            {isActive && (
              <motion.span
                layoutId="scenario-active-pill"
                className="absolute inset-0 rounded-full bg-slate-900"
                transition={{ duration: 0.3, ease: EASE }}
              />
            )}
            <span className={`relative z-10 inline-flex items-center gap-1.5 ${isActive ? 'text-white' : ''}`}>
              {s.icon}
              {s.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
