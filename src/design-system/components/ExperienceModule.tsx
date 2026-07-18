import React from 'react';
import { motion } from 'framer-motion';
import { tierStyles, revealVariants, EASE } from '../tokens';
import { Skeleton } from '../utils';
import type { StatefulProps } from '../types';

export interface ExperienceModuleData {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  ctaLabel?: string;
}

export interface ExperienceModuleProps extends StatefulProps, ExperienceModuleData {
  onOpen?: (id: string) => void;
}

/**
 * Every ExperienceModule carries an explicit Contentstack provenance mark.
 * Green is reserved exclusively for this tier across the whole product —
 * it is the only visual claim in the UI that says "this content is real,
 * not generated."
 */
export function ExperienceModule({
  id,
  icon,
  title,
  description,
  ctaLabel = 'Open module',
  onOpen,
  state = 'success',
  className = '',
}: ExperienceModuleProps) {
  const t = tierStyles.contentstack;

  if (state === 'loading') {
    return (
      <div className={`rounded-xl border ${t.border} bg-white p-3 ${className}`}>
        <Skeleton className="mb-2 h-4 w-4 rounded" />
        <Skeleton className="mb-1 h-4 w-28" />
        <Skeleton className="h-3 w-full" />
      </div>
    );
  }

  return (
    <motion.button
      type="button"
      onClick={() => onOpen?.(id)}
      variants={state === 'animated' ? revealVariants : undefined}
      initial={state === 'animated' ? 'hidden' : false}
      animate={{
        opacity: 1,
        y: 0,
        borderColor: state === 'updated' ? t.stroke : '#e2e8f0',
      }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.25, ease: EASE }}
      className={`group relative flex flex-col rounded-xl border bg-white p-3 text-left shadow-sm ${className}`}
    >
      <span
        className={`absolute right-2 top-2 inline-flex items-center gap-1 rounded-full ${t.bg} px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide ${t.text}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${t.dot}`} />
        Contentstack
      </span>
      <span className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg ${t.bg} ${t.text}`}>
        {icon}
      </span>
      <span className="pr-14 text-sm font-semibold text-slate-800">{title}</span>
      <span className="mt-1 text-xs leading-snug text-slate-500">{description}</span>
      <span className={`mt-2 inline-flex items-center gap-1 text-xs font-medium ${t.text}`}>
        {ctaLabel}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="transition-transform group-hover:translate-x-0.5">
          <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </motion.button>
  );
}

export interface ExperienceShelfProps extends StatefulProps {
  modules: ExperienceModuleData[];
  totalCount: number;
  visibleCount?: number;
  onOpenModule?: (id: string) => void;
  onViewAll?: () => void;
}

/** The compact shelf: a handful of modules plus a "View all N" trigger that opens a SideDrawer. */
export function ExperienceShelf({
  modules,
  totalCount,
  visibleCount = 4,
  onOpenModule,
  onViewAll,
  state = 'success',
  className = '',
}: ExperienceShelfProps) {
  const visible = modules.slice(0, visibleCount);
  const remaining = totalCount - visible.length;

  return (
    <div className={className}>
      <div className="grid grid-cols-2 gap-2">
        {visible.map((m) => (
          <ExperienceModule key={m.id} {...m} state={state} onOpen={onOpenModule} />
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
    </div>
  );
}
