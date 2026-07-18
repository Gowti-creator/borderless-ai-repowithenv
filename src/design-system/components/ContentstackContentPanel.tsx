import React from 'react';
import { motion } from 'framer-motion';
import { tierStyles, EASE } from '../tokens';
import { Skeleton } from '../utils';
import type { StatefulProps } from '../types';
import { ExperienceModule, type ExperienceModuleData } from './ExperienceModule';

export interface ContentstackContentPanelProps extends StatefulProps {
  modules: ExperienceModuleData[];
  locale: string;
  totalCount: number;
  visibleCount?: number;
  onOpenModule?: (id: string) => void;
  onViewAll?: () => void;
}

/**
 * Renders the actual Contentstack delivery response — module entries as
 * trusted content cards, not the underlying query code.
 */
export function ContentstackContentPanel({
  modules,
  locale,
  totalCount,
  visibleCount = 4,
  onOpenModule,
  onViewAll,
  state = 'success',
  className = '',
}: ContentstackContentPanelProps) {
  const t = tierStyles.contentstack;
  const visible = modules.slice(0, visibleCount);
  const remaining = totalCount - visible.length;
  const isLoading = state === 'loading' || state === 'animated';

  if (state === 'loading') {
    return (
      <div className={`rounded-xl border ${t.border} bg-white p-3 ${className}`}>
        <Skeleton className="mb-3 h-3 w-40" />
        <div className="grid grid-cols-2 gap-2">
          {Array.from({ length: visibleCount }).map((_, i) => (
            <div key={i} className={`rounded-xl border ${t.border} bg-white p-3`}>
              <Skeleton className="mb-2 h-4 w-4 rounded" />
              <Skeleton className="mb-1 h-4 w-28" />
              <Skeleton className="h-3 w-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className={`rounded-xl border ${t.border} bg-white p-3 ${className}`}
      initial={state === 'animated' ? { opacity: 0, y: 6 } : false}
      animate={{
        opacity: 1,
        y: 0,
        boxShadow:
          state === 'updated'
            ? [`0 0 0 0 ${t.stroke}00`, `0 0 0 6px ${t.stroke}26`, `0 0 0 0 ${t.stroke}00`]
            : `0 0 0 0 ${t.stroke}00`,
      }}
      transition={{ duration: state === 'updated' ? 0.9 : 0.3, ease: EASE }}
    >
      <div className="mb-2.5 flex items-center justify-between">
        <span className={`inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide ${t.text}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${t.dot}`} />
          {modules.length} module{modules.length === 1 ? '' : 's'} delivered
        </span>
        <span className="text-[10px] text-slate-400">{locale}</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {visible.map((m, i) => (
          <motion.div
            key={m.id}
            initial={isLoading ? { opacity: 0, y: 8 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: isLoading ? i * 0.08 : 0, duration: 0.25, ease: EASE }}
          >
            <ExperienceModule {...m} state={state} onOpen={onOpenModule} />
          </motion.div>
        ))}
      </div>

      {remaining > 0 && (
        <button
          type="button"
          onClick={onViewAll}
          className="mt-2 w-full rounded-lg border border-dashed border-slate-300 py-1.5 text-xs font-medium text-slate-500 hover:border-emerald-300 hover:text-emerald-700"
        >
          View all {totalCount} modules
        </button>
      )}
    </motion.div>
  );
}
