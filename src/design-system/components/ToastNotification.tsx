import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE } from '../tokens';
import { Skeleton } from '../utils';
import type { StatefulProps } from '../types';

export interface ToastNotificationProps extends StatefulProps {
  open: boolean;
  message: string;
  tone?: 'info' | 'success' | 'warning';
  icon?: React.ReactNode;
  onDismiss?: () => void;
  /** Auto-dismiss after N ms. 0 disables. */
  autoDismissMs?: number;
}

const TONE_CLASSES: Record<NonNullable<ToastNotificationProps['tone']>, string> = {
  info: 'border-violet-200 bg-white text-violet-700',
  success: 'border-emerald-200 bg-white text-emerald-700',
  warning: 'border-amber-200 bg-white text-amber-700',
};

export function ToastNotification({
  open,
  message,
  tone = 'info',
  icon,
  onDismiss,
  autoDismissMs = 3200,
  state = 'success',
  className = '',
}: ToastNotificationProps) {
  useEffect(() => {
    if (!open || !autoDismissMs) return;
    const id = setTimeout(() => onDismiss?.(), autoDismissMs);
    return () => clearTimeout(id);
  }, [open, autoDismissMs, onDismiss]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.98 }}
          transition={{ duration: 0.25, ease: EASE }}
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border px-4 py-3 shadow-lg ${TONE_CLASSES[tone]} ${className}`}
        >
          {state === 'loading' ? (
            <Skeleton className="h-4 w-40" />
          ) : (
            <>
              {icon}
              <span className="text-sm font-medium">{message}</span>
              {onDismiss && (
                <button
                  type="button"
                  onClick={onDismiss}
                  aria-label="Dismiss"
                  className="ml-1 text-current opacity-50 hover:opacity-100"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </button>
              )}
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
