/**
 * Split containers and resizing (DOCK-A02, issue #290).
 *
 * Pure functions over size arrays (fractions that sum to 1 unless a function
 * says pixels). No DOM access: a UI turns pointer movement into `delta`.
 */
import type { DockNode } from './document-area.js';
import { DockLayoutError } from './document-area.js';
import type { DockLayout } from './layout.js';
import { clone } from './tree.js';

export interface PaneConstraint {
  min?: number;
  max?: number;
  /** Fixed panes never change size when a splitter is dragged. */
  fixed?: boolean;
  resizable?: boolean;
  collapsible?: boolean;
  collapsedSize?: number;
  /** Auto-collapse when dragged below this size. */
  collapseThreshold?: number;
}

const EPS = 1e-9;

export function weightsToSizes(weights: number[]): number[] {
  const total = weights.reduce((a, b) => a + Math.max(0, b), 0);
  if (total <= 0) return weights.map(() => 1 / weights.length);
  return weights.map((w) => Math.max(0, w) / total);
}

function lock(c: PaneConstraint | undefined): boolean {
  return !!c && (c.fixed === true || c.resizable === false);
}

/**
 * Moves the splitter after pane `index` by `delta` (positive = towards the
 * end). The two panes around it change; with `overflow: 'push'` further
 * panes give up space once the neighbour reached its minimum.
 */
export function dragSplitter(
  sizes: number[],
  index: number,
  delta: number,
  constraints: PaneConstraint[] = [],
  options: { overflow?: 'stop' | 'push' } = {},
): number[] {
  if (index < 0 || index >= sizes.length - 1) {
    throw new DockLayoutError(`No splitter after pane ${index}`);
  }
  const out = [...sizes];
  if (delta === 0) return out;
  const forward = delta > 0;
  const growIdx = forward ? index : index + 1;
  const shrinkIdx: number[] = [];
  if (forward) {
    for (let j = index + 1; j < sizes.length; j++) shrinkIdx.push(j);
  } else {
    for (let j = index; j >= 0; j--) shrinkIdx.push(j);
  }
  const shrinkers =
    options.overflow === 'push' ? shrinkIdx : shrinkIdx.slice(0, 1);
  if (lock(constraints[growIdx])) return out;
  const roomGrow =
    (constraints[growIdx]?.max ?? Infinity) - (out[growIdx] as number);
  const room = (j: number): number =>
    lock(constraints[j])
      ? 0
      : Math.max(0, (out[j] as number) - (constraints[j]?.min ?? 0));
  const roomShrink = shrinkers.reduce((sum, j) => sum + room(j), 0);
  let amount = Math.min(Math.abs(delta), Math.max(0, roomGrow), roomShrink);
  if (amount < EPS) return out;
  out[growIdx] = (out[growIdx] as number) + amount;
  for (const j of shrinkers) {
    const take = Math.min(amount, room(j));
    out[j] = (out[j] as number) - take;
    amount -= take;
    if (amount < EPS) break;
  }
  return out;
}

export function clampSizes(
  sizes: number[],
  constraints: PaneConstraint[] = [],
): number[] {
  const out = sizes.map((s, i) =>
    Math.min(
      constraints[i]?.max ?? Infinity,
      Math.max(constraints[i]?.min ?? 0, s),
    ),
  );
  const total = out.reduce((a, b) => a + b, 0);
  return total > 0 ? out.map((s) => s / total) : out;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Child rectangles of a split inside `rect`, with splitters of `thickness`. */
export function splitRects(
  orientation: 'horizontal' | 'vertical',
  rect: Rect,
  sizes: number[],
  thickness = 0,
): { panes: Rect[]; splitters: Rect[] } {
  const horizontal = orientation === 'horizontal';
  const total = horizontal ? rect.width : rect.height;
  const usable = Math.max(0, total - thickness * (sizes.length - 1));
  const panes: Rect[] = [];
  const splitters: Rect[] = [];
  let offset = 0;
  sizes.forEach((s, i) => {
    const len = usable * s;
    panes.push(
      horizontal
        ? { x: rect.x + offset, y: rect.y, width: len, height: rect.height }
        : { x: rect.x, y: rect.y + offset, width: rect.width, height: len },
    );
    offset += len;
    if (i < sizes.length - 1) {
      splitters.push(
        horizontal
          ? {
              x: rect.x + offset,
              y: rect.y,
              width: thickness,
              height: rect.height,
            }
          : {
              x: rect.x,
              y: rect.y + offset,
              width: rect.width,
              height: thickness,
            },
      );
      offset += thickness;
    }
  });
  return { panes, splitters };
}

/** Rectangles for every node id of a nested layout. */
export function layoutRects(
  root: DockNode,
  rect: Rect,
  thickness = 0,
): Record<string, Rect> {
  const out: Record<string, Rect> = {};
  const walk = (node: DockNode, r: Rect): void => {
    if (node.id) out[node.id] = r;
    if (node.type !== 'split' || !node.children) return;
    const sizes =
      (node['sizes'] as number[] | undefined) ??
      node.children.map(() => 1 / node.children!.length);
    const { panes } = splitRects(
      node['orientation'] === 'vertical' ? 'vertical' : 'horizontal',
      r,
      sizes,
      thickness,
    );
    node.children.forEach((c, i) => walk(c, panes[i] as Rect));
  };
  walk(root, rect);
  return out;
}

/** Returns the index of the splitter whose (inflated) hit area contains the point. */
export function hitTestSplitter(
  point: { x: number; y: number },
  splitters: Rect[],
  hitArea: number,
  orientation: 'horizontal' | 'vertical' = 'horizontal',
): number {
  return splitters.findIndex((s) => {
    const grow =
      Math.max(
        0,
        hitArea - (orientation === 'horizontal' ? s.width : s.height),
      ) / 2;
    return orientation === 'horizontal'
      ? point.x >= s.x - grow &&
          point.x <= s.x + s.width + grow &&
          point.y >= s.y &&
          point.y <= s.y + s.height
      : point.y >= s.y - grow &&
          point.y <= s.y + s.height + grow &&
          point.x >= s.x &&
          point.x <= s.x + s.width;
  });
}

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

// ---------------------------------------------------------------- session

export interface ResizeEventDetail {
  source: 'pointer' | 'keyboard' | 'api';
  splitterId: string;
  sizesBefore: number[];
  sizesAfter: number[];
}

export interface BeforeResizeEvent {
  proposedSizes: number[];
  defaultPrevented: boolean;
  preventDefault(): void;
  setSizes(sizes: number[]): void;
}

export interface ResizeSessionOptions {
  sizes: number[];
  constraints?: PaneConstraint[];
  mode?: 'live' | 'ghost';
  overflow?: 'stop' | 'push';
  splitterId?: string;
  snapPoints?: number[];
  snapThreshold?: number;
  snapIncrement?: number;
  beforeResize?: (event: BeforeResizeEvent) => void;
}

type SessionEvents = {
  resizeStart: ResizeEventDetail;
  resize: ResizeEventDetail;
  resizeEnd: ResizeEventDetail;
  resizeRejected: ResizeEventDetail;
  snap: { position: number };
};

export function createResizeSession(options: ResizeSessionOptions) {
  const { constraints = [], mode = 'live', splitterId = 'splitter' } = options;
  let committed = [...options.sizes];
  let preview = [...options.sizes];
  let startSizes = [...options.sizes];
  let active = -1;
  const listeners: {
    [K in keyof SessionEvents]: Set<(d: SessionEvents[K]) => void>;
  } = {
    resizeStart: new Set(),
    resize: new Set(),
    resizeEnd: new Set(),
    resizeRejected: new Set(),
    snap: new Set(),
  };
  const emit = <K extends keyof SessionEvents>(
    k: K,
    d: SessionEvents[K],
  ): void => listeners[k].forEach((fn) => fn(d));
  const detail = (after: number[]): ResizeEventDetail => ({
    source: 'pointer',
    splitterId,
    sizesBefore: [...committed],
    sizesAfter: [...after],
  });

  return {
    start(index: number): void {
      active = index;
      startSizes = [...committed];
      preview = [...committed];
      emit('resizeStart', detail(committed));
    },
    /** `delta` is the total movement since start() in size fractions. */
    move(delta: number): number[] {
      if (active < 0) throw new DockLayoutError('Call start() before move()');
      let d = delta;
      const pos0 = startSizes.slice(0, active + 1).reduce((a, b) => a + b, 0);
      let pos = pos0 + d;
      if (options.snapPoints) {
        const s = snapToPoints(
          pos,
          options.snapPoints,
          options.snapThreshold ?? 0.02,
        );
        if (s.snappedTo !== null) emit('snap', { position: s.snappedTo });
        pos = s.position;
      }
      if (options.snapIncrement)
        pos = snapToIncrement(pos, options.snapIncrement);
      d = pos - pos0;
      const proposed = dragSplitter(
        startSizes,
        active,
        d,
        constraints,
        options.overflow ? { overflow: options.overflow } : {},
      );
      const ev: BeforeResizeEvent = {
        proposedSizes: proposed,
        defaultPrevented: false,
        preventDefault() {
          this.defaultPrevented = true;
        },
        setSizes(s) {
          this.proposedSizes = s;
        },
      };
      options.beforeResize?.(ev);
      if (ev.defaultPrevented) {
        emit('resizeRejected', detail(ev.proposedSizes));
        return mode === 'live' ? committed : preview;
      }
      preview = ev.proposedSizes;
      if (mode === 'live') committed = [...preview];
      emit('resize', detail(preview));
      return [...preview];
    },
    end(): number[] {
      if (active < 0) return committed;
      if (mode === 'ghost') committed = [...preview];
      emit('resizeEnd', detail(committed));
      active = -1;
      return [...committed];
    },
    getSizes: () => [...committed],
    getPreview: () => [...preview],
    on<K extends keyof SessionEvents>(
      type: K,
      fn: (d: SessionEvents[K]) => void,
    ): () => void {
      listeners[type].add(fn);
      return () => void listeners[type].delete(fn);
    },
  };
}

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
