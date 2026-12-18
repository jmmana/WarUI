import type { DockLayout } from './layout.js';
import { type DockNode, DockLayoutError } from './document-area.js';
import { clone } from './tree.js';
import { weightsToSizes, type PaneConstraint, dragSplitter } from './split-drag.js';
import { expandPane, collapsePane } from './split-resize-policy.js';

// ---------------------------------------------------------------- sizing api

const EASINGS: Record<string, (t: number) => number> = {
  linear: (t) => t,
  easeIn: (t) => t * t,
  easeOut: (t) => 1 - (1 - t) * (1 - t),
  easeInOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
};


export function interpolateSizes(
  from: number[],
  to: number[],
  t: number,
  easing: keyof typeof EASINGS = 'linear',
): number[] {
  const e = (EASINGS[easing] ?? EASINGS['linear'])!(
    Math.min(1, Math.max(0, t)),
  );
  return from.map((f, i) => f + ((to[i] as number) - f) * e);
}


/** Animation frames for a programmatic size change; one frame when reduced motion. */
export function sizeFrames(
  from: number[],
  to: number[],
  options: {
    duration?: number;
    fps?: number;
    easing?: keyof typeof EASINGS;
    reducedMotion?: boolean;
  } = {},
): number[][] {
  const {
    duration = 200,
    fps = 60,
    easing = 'easeInOut',
    reducedMotion = false,
  } = options;
  if (reducedMotion || duration <= 0) return [to];
  const n = Math.max(1, Math.round((duration / 1000) * fps));
  return Array.from({ length: n }, (_, i) =>
    interpolateSizes(from, to, (i + 1) / n, easing),
  );
}


// ---------------------------------------------------------------- persistence

export function saveSizes(layout: DockLayout): Record<string, number[]> {
  const out: Record<string, number[]> = {};
  const walk = (n: DockNode): void => {
    if (n.type === 'split' && n.id && Array.isArray(n['sizes']))
      out[n.id] = [...(n['sizes'] as number[])];
    n.children?.forEach(walk);
  };
  walk(layout.root);
  return out;
}


export function restoreSizes(
  layout: DockLayout,
  saved: Record<string, number[]>,
  options: { strict?: boolean } = {},
): { layout: DockLayout; skipped: string[] } {
  const out = clone(layout);
  const seen = new Set<string>();
  const skipped: string[] = [];
  const walk = (n: DockNode): void => {
    if (n.type === 'split' && n.id && saved[n.id]) {
      seen.add(n.id);
      const s = saved[n.id] as number[];
      if (s.length === (n.children?.length ?? 0))
        n['sizes'] = weightsToSizes(s);
      else skipped.push(n.id);
    }
    n.children?.forEach(walk);
  };
  walk(out.root);
  for (const id of Object.keys(saved)) if (!seen.has(id)) skipped.push(id);
  if (options.strict && skipped.length > 0)
    throw new DockLayoutError(
      `Cannot restore sizes for: ${skipped.join(', ')}`,
    );
  return { layout: out, skipped };
}


// ---------------------------------------------------------------- rtl, touch, actions

export function toPhysicalSizes(
  sizes: number[],
  dir: 'ltr' | 'rtl',
  orientation: 'horizontal' | 'vertical' = 'horizontal',
): number[] {
  return dir === 'rtl' && orientation === 'horizontal'
    ? [...sizes].reverse()
    : [...sizes];
}


export function shouldStartResize(input: {
  pointerType: 'mouse' | 'touch' | 'pen';
  heldMs: number;
  touchActivation?: 'immediate' | 'longPress';
  longPressDelay?: number;
}): boolean {
  if (
    input.pointerType !== 'touch' ||
    (input.touchActivation ?? 'immediate') === 'immediate'
  )
    return true;
  return input.heldMs >= (input.longPressDelay ?? 400);
}


export function splitterHitSize(
  pointerType: 'mouse' | 'touch' | 'pen',
  options: { hitAreaSize?: number; touchHitAreaSize?: number } = {},
): number {
  const base = options.hitAreaSize ?? 8;
  return pointerType === 'touch'
    ? Math.max(base, options.touchHitAreaSize ?? 24)
    : base;
}


export type DoubleClickAction = 'collapse' | 'reset' | 'equalize' | 'none';


export function applyDoubleClickAction(
  action: DoubleClickAction,
  sizes: number[],
  index: number,
  initial: number[],
  options: {
    collapsedSize?: number;
    collapsed?: boolean;
    previous?: number;
  } = {},
): number[] {
  if (action === 'none') return [...sizes];
  if (action === 'reset') return [...initial];
  if (action === 'equalize') return sizes.map(() => 1 / sizes.length);
  if (options.collapsed && options.previous !== undefined)
    return expandPane(sizes, index, options.previous);
  return collapsePane(
    sizes,
    index,
    options.collapsedSize === undefined
      ? {}
      : { collapsedSize: options.collapsedSize },
  ).sizes;
}


/** Drags several linked splitters (across sibling splits) together. */
export function linkedDrag(
  splits: Record<string, number[]>,
  links: { splitId: string; index: number }[],
  delta: number,
  constraints: Record<string, PaneConstraint[]> = {},
): Record<string, number[]> {
  const out: Record<string, number[]> = {};
  for (const [id, s] of Object.entries(splits)) out[id] = [...s];
  for (const l of links) {
    const s = out[l.splitId];
    if (s)
      out[l.splitId] = dragSplitter(
        s,
        l.index,
        delta,
        constraints[l.splitId] ?? [],
      );
  }
  return out;
}
