import React from 'react';
import { motion } from 'framer-motion';
import { popVariants, EASE } from '../tokens';
import { Skeleton, PulseDot } from '../utils';
import type { StatefulProps } from '../types';

export interface TrustBadgeProps extends StatefulProps {
  label: string;
  icon?: React.ReactNode;
  tone?: 'positive' | 'neutral' | 'warning';
}

const TONE_CLASSES: Record<NonNullable<TrustBadgeProps['tone']>, string> = {
  positive: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  neutral: 'border-slate-200 bg-slate-50 text-slate-600',
  warning: 'border-amber-200 bg-amber-50 text-amber-700',
};

const TONE_DOT: Record<NonNullable<TrustBadgeProps['tone']>, string> = {
  positive: 'bg-emerald-500',
  neutral: 'bg-slate-400',
  warning: 'bg-amber-500',
};

export function TrustBadge({
  label,
  icon,
  tone = 'positive',
  state = 'success',
  className = '',
}: TrustBadgeProps) {
  if (state === 'loading') {
    return <Skeleton className={`h-6 w-24 rounded-full ${className}`} />;
  }

  return (
    <motion.span
      variants={popVariants}
      initial={state === 'animated' ? 'hidden' : false}
      animate={state === 'animated' ? 'visible' : 'visible'}
      whileHover={{ scale: 1.03 }}
      transition={{ duration: 0.2, ease: EASE }}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${TONE_CLASSES[tone]} ${className}`}
    >
      {icon ?? <PulseDot colorClass={TONE_DOT[tone]} ping={state === 'updated'} />}
      {label}
    </motion.span>
  );
}
