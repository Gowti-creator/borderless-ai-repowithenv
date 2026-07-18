import React, { useEffect, useState } from 'react';

/**
 * Counts up from 0 to `target` with ease-out timing. Used by ConfidenceRing.
 * When `active` is false, snaps straight to `target` (no animation) — used
 * for `success` state where the value should already be settled.
 */
export function useCountUp(target: number, active: boolean, duration = 1100): number {
  const [value, setValue] = useState(active ? 0 : target);

  useEffect(() => {
    if (!active) {
      setValue(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, active, duration]);

  return value;
}

/**
 * Reveals `text` one character at a time. Used by ContentstackQueryPanel to
 * make the query feel like it's being composed live, not pasted in.
 */
export function useTypewriter(text: string, active: boolean, speedMs = 14): string {
  const [display, setDisplay] = useState(active ? '' : text);

  useEffect(() => {
    if (!active) {
      setDisplay(text);
      return;
    }
    setDisplay('');
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setDisplay(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, speedMs);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, active, speedMs]);

  return display;
}

/** A single skeleton block. Radius/size controlled entirely via className. */
export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-slate-200/70 ${className}`} />;
}

/** A small live/status dot with an optional ping ring. */
export function PulseDot({
  colorClass = 'bg-emerald-500',
  ping = false,
}: {
  colorClass?: string;
  ping?: boolean;
}) {
  return (
    <span className="relative inline-flex h-2 w-2">
      {ping && (
        <span
          className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${colorClass}`}
        />
      )}
      <span className={`relative inline-flex h-2 w-2 rounded-full ${colorClass}`} />
    </span>
  );
}

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
