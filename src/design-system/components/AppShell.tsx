import React from 'react';
import { motion } from 'framer-motion';
import { staggerContainer, revealVariants } from '../tokens';
import { Skeleton } from '../utils';
import type { ComponentState, StatefulProps } from '../types';

export interface AppShellProps extends StatefulProps {
  /** Top brand/trust strip. */
  header: React.ReactNode;
  /** Slim strip beneath the header — journey summary, spine, etc. Optional. */
  subheader?: React.ReactNode;
  /** Left rail — raw signals. */
  leftRail: React.ReactNode;
  /** Center stage — Mission / Intent / Query / Modules narrative. */
  center: React.ReactNode;
  /** Right rail — trust snapshot, suggestions. */
  rightRail: React.ReactNode;
  /** Thin footer strip. Optional. */
  footer?: React.ReactNode;
  /**
   * CSS width expressions for the outer columns (any valid grid-template-
   * columns track, e.g. "240px" or "clamp(200px,16vw,260px)"). Center
   * column is always `1fr`. Defaults preserve the original fixed layout.
   */
  leftWidth?: string;
  rightWidth?: string;
}

/**
 * Fixed, single-viewport grid. Deliberately has no overflow scrolling on
 * the root — any zone that needs more content than fits uses a SideDrawer,
 * not page scroll.
 */
export function AppShell({
  header,
  subheader,
  leftRail,
  center,
  rightRail,
  footer,
  leftWidth = '220px',
  rightWidth = '300px',
  state = 'success',
  className = '',
}: AppShellProps) {
  if (state === 'loading') {
    return (
      <div className={`grid h-screen grid-rows-[auto_auto_1fr_auto] gap-3 bg-slate-50 p-4 ${className}`}>
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-10 w-full" />
        <div className="grid grid-cols-[220px_1fr_300px] gap-4">
          <Skeleton className="h-full w-full" />
          <Skeleton className="h-full w-full" />
          <Skeleton className="h-full w-full" />
        </div>
        <Skeleton className="h-6 w-full" />
      </div>
    );
  }

  const Wrapper = state === 'animated' ? motion.div : 'div';
  const wrapperMotionProps =
    state === 'animated'
      ? { variants: staggerContainer, initial: 'hidden', animate: 'visible' }
      : {};

  const Zone = state === 'animated' ? motion.div : 'div';
  const zoneMotionProps = state === 'animated' ? { variants: revealVariants } : {};

  return (
    <Wrapper
      {...(wrapperMotionProps as any)}
      className={`grid h-screen grid-rows-[auto_auto_1fr_auto] overflow-hidden bg-slate-50 text-slate-900 ${className}`}
    >
      <Zone {...(zoneMotionProps as any)} className="border-b border-slate-200 bg-white px-6 py-3">
        {header}
      </Zone>

      {subheader && (
        <Zone {...(zoneMotionProps as any)} className="border-b border-slate-200 bg-white/70 px-6 py-2">
          {subheader}
        </Zone>
      )}

      <div
        className="grid min-h-0 gap-4 overflow-hidden px-6 py-4"
        style={{ gridTemplateColumns: `${leftWidth} minmax(0,1fr) ${rightWidth}` }}
      >
        <Zone {...(zoneMotionProps as any)} className="min-h-0 overflow-hidden">
          {leftRail}
        </Zone>
        <Zone {...(zoneMotionProps as any)} className="min-h-0 overflow-hidden">
          {center}
        </Zone>
        <Zone {...(zoneMotionProps as any)} className="min-h-0 overflow-hidden">
          {rightRail}
        </Zone>
      </div>

      {footer && (
        <Zone {...(zoneMotionProps as any)} className="border-t border-slate-200 bg-white px-6 py-2 text-xs text-slate-400">
          {footer}
        </Zone>
      )}
    </Wrapper>
  );
}

export function useShellState(initial: ComponentState = 'loading') {
  return React.useState<ComponentState>(initial);
}
