import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE } from '../tokens';
import { Skeleton } from '../utils';
import type { StatefulProps } from '../types';

export interface SideDrawerProps extends StatefulProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  side?: 'left' | 'right';
  children: React.ReactNode;
}

/**
 * Everything that doesn't fit in the single-viewport main stage — the full
 * compliance center, the full module grid, the full suggestions queue —
 * lives here. Content is preserved, not deleted; it's one click away.
 */
export function SideDrawer({
  open,
  onClose,
  title,
  subtitle,
  side = 'right',
  children,
  state = 'success',
  className = '',
}: SideDrawerProps) {
  const fromX = side === 'right' ? '100%' : '-100%';

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="fixed inset-0 z-40 bg-slate-900/30"
            onClick={onClose}
          />
          <motion.div
            key="panel"
            initial={{ x: fromX }}
            animate={{ x: 0 }}
            exit={{ x: fromX }}
            transition={{ duration: 0.32, ease: EASE }}
            className={`fixed top-0 z-50 h-full w-[420px] overflow-y-auto bg-white shadow-2xl ${
              side === 'right' ? 'right-0' : 'left-0'
            } ${className}`}
          >
            <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-200 bg-white px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">{title}</h2>
                {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <div className="p-5">
              {state === 'loading' ? (
                <div className="space-y-3">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ) : (
                children
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
