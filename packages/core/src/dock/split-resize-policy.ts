import { EPS, type PaneConstraint, dragSplitter } from './split-drag.js';

export type ResizePolicy = 'proportional' | 'first' | 'last' | 'priority';


/** Distributes a container size change (px) over pane sizes (px). */
export function distributeContainerResize(
  pixels: number[],
  delta: number,
  options: {
    policy?: ResizePolicy;
    priorities?: number[];
    min?: number[];
  } = {},
): number[] {
  const { policy = 'proportional', priorities = [], min = [] } = options;
  const total = pixels.reduce((a, b) => a + b, 0);
  let out: number[];
  if (policy === 'first') out = pixels.map((p, i) => (i === 0 ? p + delta : p));
  else if (policy === 'last')
    out = pixels.map((p, i) => (i === pixels.length - 1 ? p + delta : p));
  else if (policy === 'priority') {
    const top = Math.max(...pixels.map((_, i) => priorities[i] ?? 0));
    const winners = pixels.map((_, i) => (priorities[i] ?? 0) === top);
    const base = pixels.reduce((s, p, i) => s + (winners[i] ? p : 0), 0) || 1;
    out = pixels.map((p, i) => (winners[i] ? p + (delta * p) / base : p));
  } else
    out = pixels.map(
      (p) => p + (total > 0 ? (delta * p) / total : delta / pixels.length),
    );
  return out.map((p, i) => Math.max(min[i] ?? 0, p));
}


// ---------------------------------------------------------------- collapse

export interface CollapseResult {
  sizes: number[];
  /** Size the pane had before collapsing; pass it to expandPane. */
  previous: number;
}


export function collapsePane(
  sizes: number[],
  index: number,
  options: { collapsedSize?: number; target?: 'before' | 'after' } = {},
): CollapseResult {
  const collapsed = options.collapsedSize ?? 0;
  const previous = sizes[index] as number;
  const out = [...sizes];
  const give = options.target === 'before' ? index - 1 : index + 1;
  const neighbour =
    give >= 0 && give < sizes.length ? give : index === 0 ? 1 : index - 1;
  out[index] = collapsed;
  out[neighbour] = (out[neighbour] as number) + (previous - collapsed);
  return { sizes: out, previous };
}


export function expandPane(
  sizes: number[],
  index: number,
  previous: number,
): number[] {
  const out = [...sizes];
  let need = previous - (out[index] as number);
  out[index] = previous;
  const order = sizes
    .map((_, i) => i)
    .filter((i) => i !== index)
    .sort((a, b) => Math.abs(a - index) - Math.abs(b - index));
  for (const j of order) {
    const take = Math.min(need, out[j] as number);
    out[j] = (out[j] as number) - take;
    need -= take;
    if (need < EPS) break;
  }
  return out;
}


/** True when a drag ended below the pane's collapse threshold. */
export function shouldAutoCollapse(
  size: number,
  constraint: PaneConstraint | undefined,
): boolean {
  return (
    !!constraint?.collapsible &&
    constraint.collapseThreshold !== undefined &&
    size < constraint.collapseThreshold
  );
}


// ---------------------------------------------------------------- keyboard

export interface KeyboardResize {
  sizes: number[];
  handled: boolean;
}


/** Keyboard resizing of a focused splitter (arrows, Shift = large step, Home/End). */
export function keyboardResize(
  key: string,
  shiftKey: boolean,
  sizes: number[],
  index: number,
  options: {
    orientation?: 'horizontal' | 'vertical';
    dir?: 'ltr' | 'rtl';
    step?: number;
    largeStep?: number;
    constraints?: PaneConstraint[];
  } = {},
): KeyboardResize {
  const {
    orientation = 'horizontal',
    dir = 'ltr',
    step = 0.01,
    largeStep = 0.1,
    constraints = [],
  } = options;
  const amount = shiftKey ? largeStep : step;
  const flip = orientation === 'horizontal' && dir === 'rtl' ? -1 : 1;
  const keys =
    orientation === 'horizontal'
      ? { dec: 'ArrowLeft', inc: 'ArrowRight' }
      : { dec: 'ArrowUp', inc: 'ArrowDown' };
  let delta: number | undefined;
  if (key === keys.inc) delta = amount * flip;
  else if (key === keys.dec) delta = -amount * flip;
  else if (key === 'Home') delta = -1;
  else if (key === 'End') delta = 1;
  if (delta === undefined) return { sizes: [...sizes], handled: false };
  return {
    sizes: dragSplitter(sizes, index, delta, constraints),
    handled: true,
  };
}


// ---------------------------------------------------------------- snapping

export function snapToPoints(
  position: number,
  points: number[],
  threshold: number,
): { position: number; snappedTo: number | null } {
  let best: number | null = null;
  for (const p of points) {
    if (
      Math.abs(p - position) <= threshold &&
      (best === null || Math.abs(p - position) < Math.abs(best - position))
    )
      best = p;
  }
  return best === null
    ? { position, snappedTo: null }
    : { position: best, snappedTo: best };
}


export function snapToIncrement(
  position: number,
  increment: number,
  origin = 0,
): number {
  if (increment <= 0) return position;
  return origin + Math.round((position - origin) / increment) * increment;
}
