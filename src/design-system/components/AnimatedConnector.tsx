import React from 'react';
import { motion } from 'framer-motion';
import { tierStyles } from '../tokens';
import type { StatefulProps, Tier } from '../types';

export interface AnimatedConnectorProps extends StatefulProps {
  orientation?: 'horizontal' | 'vertical';
  tier?: Tier;
  /** Length in px along the main axis. */
  length?: number;
  /** Whether the pulse dot should be traveling right now. */
  active?: boolean;
}

/**
 * This is the single component that makes the pipeline legible without
 * narration: a line between two nodes, with a small dot that travels
 * along it. Ambient (slow, looping) at idle; fast + one-shot when a new
 * signal is deliberately propagating through the spine.
 */
export function AnimatedConnector({
  orientation = 'horizontal',
  tier = 'signal',
  length = 64,
  active = true,
  state = 'success',
  className = '',
}: AnimatedConnectorProps) {
  const t = tierStyles[tier];
  const isVertical = orientation === 'vertical';
  const width = isVertical ? 3 : length;
  const height = isVertical ? length : 3;

  if (state === 'loading') {
    return (
      <div
        className={`animate-pulse rounded-full bg-slate-200 ${className}`}
        style={{ width, height }}
      />
    );
  }

  const duration = state === 'updated' ? 0.6 : 2.4;
  const repeat = state === 'updated' ? 0 : Infinity;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      aria-hidden
    >
      <line
        x1={isVertical ? width / 2 : 0}
        y1={isVertical ? 0 : height / 2}
        x2={isVertical ? width / 2 : width}
        y2={isVertical ? height : height / 2}
        stroke="#e2e8f0"
        strokeWidth={2}
      />
      {active && (
        <motion.circle
          r={3}
          fill={t.stroke}
          initial={isVertical ? { cy: 0, cx: width / 2 } : { cx: 0, cy: height / 2 }}
          animate={
            isVertical
              ? { cy: [0, height], cx: width / 2 }
              : { cx: [0, width], cy: height / 2 }
          }
          transition={{ duration, repeat, ease: 'linear' }}
        />
      )}
    </svg>
  );
}
