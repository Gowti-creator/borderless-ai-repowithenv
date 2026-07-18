import React from 'react';
import { motion } from 'framer-motion';
import { tierStyles, EASE } from '../tokens';
import { Skeleton, useTypewriter } from '../utils';
import type { StatefulProps } from '../types';

export interface ContentstackQueryPanelProps extends StatefulProps {
  contentType: string;
  locale: string;
  filters: Record<string, string | number>;
}

function formatQuery(contentType: string, locale: string, filters: Record<string, string | number>): string {
  const filterLines = Object.entries(filters)
    .map(([k, v]) => `    ${k}: ${typeof v === 'string' ? `"${v}"` : v}`)
    .join(',\n');
  return `stack.contentType("${contentType}")\n  .entries()\n  .query({\n    locale: "${locale}",\n${filterLines}\n  })\n  .find()`;
}

/**
 * Makes the Contentstack query visible as a real request shape, not a
 * placeholder — the filters are explicitly labeled as coming from Mission
 * and Intent so the causal chain reads directly out of the query text.
 */
export function ContentstackQueryPanel({
  contentType,
  locale,
  filters,
  state = 'success',
  className = '',
}: ContentstackQueryPanelProps) {
  const t = tierStyles.contentstack;
  const query = formatQuery(contentType, locale, filters);
  const isTyping = state === 'animated' || state === 'updated';
  const display = useTypewriter(query, isTyping, 4);

  if (state === 'loading') {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
        <Skeleton className="mb-2 h-3 w-32 bg-slate-700" />
        <Skeleton className="h-24 w-full bg-slate-700" />
      </div>
    );
  }

  return (
    <motion.div
      className={`rounded-xl border border-slate-800 bg-slate-900 p-4 font-mono ${className}`}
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
      <div className="mb-2 flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
        <span className="ml-2 text-[10px] uppercase tracking-wide text-emerald-400">
          Contentstack Delivery API
        </span>
      </div>
      <pre className="whitespace-pre-wrap text-[12px] leading-relaxed text-slate-200">
        {display}
        {isTyping && <span className="animate-pulse text-emerald-400">▍</span>}
      </pre>
    </motion.div>
  );
}
