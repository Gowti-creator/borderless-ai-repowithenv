import React from 'react';
import { motion } from 'framer-motion';
import { tierStyles, EASE } from '../tokens';
import { useCountUp } from '../utils';
import type { StatefulProps, Tier } from '../types';

export interface ConfidenceRingProps extends StatefulProps {
  /** 0–100 */
  value: number;
  tier: Tier;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

const SIZE_MAP = {
  sm: { box: 44, stroke: 4, font: 'text-xs' },
  md: { box: 72, stroke: 5, font: 'text-lg' },
  lg: { box: 104, stroke: 6, font: 'text-2xl' },
};

export function ConfidenceRing({
  value,
  tier,
  size = 'md',
  label,
  state = 'success',
  className = '',
}: ConfidenceRingProps) {
  const t = tierStyles[tier];
  const { box, stroke, font } = SIZE_MAP[size];
  const r = (box - stroke) / 2;
  const circumference = 2 * Math.PI * r;

  const isCounting = state === 'animated' || state === 'updated';
  const displayValue = useCountUp(value, isCounting, 1100);

  if (state === 'loading') {
    return (
      <div
        className={`animate-pulse rounded-full bg-slate-200 ${className}`}
        style={{ width: box, height: box }}
      />
    );
  }

  const offset = circumference * (1 - displayValue / 100);

  return (
    <div className={`flex flex-col items-center justify-center ${className}`} style={{ width: box }}>
      <div className="relative" style={{ width: box, height: box }}>
        <svg width={box} height={box} viewBox={`0 0 ${box} ${box}`} className="-rotate-90">
          <circle cx={box / 2} cy={box / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
          <motion.circle
            cx={box / 2}
            cy={box / 2}
            r={r}
            fill="none"
            stroke={t.stroke}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={false}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: isCounting ? 1.1 : 0.3, ease: EASE }}
          />
        </svg>
        <div className={`absolute inset-0 flex items-center justify-center font-semibold ${font} ${t.textStrong}`}>
          {displayValue}%
        </div>
      </div>
      {label && <div className="mt-1 text-[10px] uppercase tracking-wide text-slate-400">{label}</div>}
    </div>
  );
}
