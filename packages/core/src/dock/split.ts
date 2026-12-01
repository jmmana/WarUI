/**
 * Split container rules for WarDockManager (DOCK-A02-F07..F09, issue #290).
 *
 * Framework-free and DOM-free. All sizes are in pixels. Functions are pure:
 * they never mutate their input and return new size arrays.
 *
 * F07 fixed and non-resizable panes
 * - `pane.fixed` locks the pane size. A fixed pane ignores drags, keyboard
 *   input and container resizes, and the splitters next to it are disabled.
 * - `pane.resizable === false` only disables the adjacent splitters. Such a
 *   pane may still absorb container resizes.
 * - `splitter.disabled` disables a single splitter.
 * - A disabled splitter always has `aria-disabled="true"` and no resize
 *   cursor. It is removed from the Tab order (tabIndex -1) unless
 *   `focusableWhenDisabled` is set, in which case it stays focusable and is
 *   announced as disabled.
 * - If every pane is fixed, a container resize changes nothing and the
 *   unabsorbed amount is reported as `overflow`.
 * - A drag that is already running when a pane becomes fixed must be ignored
 *   by the caller: `resizeSplitter` re-checks the flags on every call, so
 *   feeding it the current flags is enough.
 *
 * F08 container-resize policy. Let delta = containerSize - sum(sizes) and
 * `movable` = panes that are not fixed.
 *
 *   proportional:
 *     active = movable panes with room in the direction of delta
 *     while remaining > 0 and active is not empty:
 *       for each pane: take = min(remaining * size / sum(active sizes), room)
 *       remaining -= sum(take); drop panes that reached a bound
 *   priority:
 *     order = movable sorted by resizePriority ascending (default 0), ties
 *     keep document order
 *   first: order = movable in document order
 *   last:  order = movable in reverse document order
 *   priority / first / last:
 *     for each pane in order: take = min(remaining, room); remaining -= take
 *
 * `room` is (max - size) when growing and (size - min) when shrinking, and
 * 0 for fixed panes. Whatever cannot be absorbed is returned as `overflow`.
 * The policy is applied only by `resizeContainer`, never by splitter drags.
 *
 * F09 thickness and hit area
 * - `splitter.size` is the visual thickness and the only part that takes
 *   layout space. The hit area is an absolutely positioned box centred on the
 *   splitter, so it never takes layout space.
 * - The hit area is never smaller than the thickness and at least
 *   MIN_HIT_AREA_SIZE, so a thickness of 0 stays usable.
 * - The hit area is painted above pane content, including scrollbars inside
 *   its bounds, and above neighbouring nested splitters; outside its bounds
 *   it receives no pointer events.
 */

export type SplitOrientation = 'horizontal' | 'vertical';

export interface SplitPane {
  id?: string;
  /** Current size in px. */
  size: number;
  /** Minimum size in px. Default 0. */
  min?: number;
  /** Maximum size in px. Default unbounded. */
  max?: number;
  /** Locks the size and disables the adjacent splitters. */
  fixed?: boolean;
  /** `false` disables the adjacent splitters only. Default true. */
  resizable?: boolean;
  /** Lower values absorb container resizes first (priority policy). Default 0. */
  resizePriority?: number;
}

export interface SplitterConfig {
  disabled?: boolean;
  /** Keep a disabled splitter in the Tab order. Default false. */
  focusableWhenDisabled?: boolean;
}

export interface SplitterState {
  disabled: boolean;
  ariaDisabled: 'true' | undefined;
  tabIndex: 0 | -1;
  cursor: 'col-resize' | 'row-resize' | 'default';
}

export type ResizePolicy = 'proportional' | 'priority' | 'first' | 'last';

export const resizePolicies = ['proportional', 'priority', 'first', 'last'] as const;

export interface ContainerResizeEvent {
  policy: ResizePolicy;
  previousSize: number;
  containerSize: number;
  delta: number;
  /** Signed amount no pane could absorb; 0 when everything was absorbed. */
  overflow: number;
  sizes: number[];
}

const EPSILON = 1e-9;

function isLocked(pane: SplitPane): boolean {
  return pane.fixed === true || pane.resizable === false;
}

function bounds(pane: SplitPane): [number, number] {
  if (pane.fixed) return [pane.size, pane.size];
  const min = Math.max(0, pane.min ?? 0);
  return [min, Math.max(min, pane.max ?? Number.POSITIVE_INFINITY)];
}

/** True when the splitter between pane `index` and `index + 1` is disabled. */
export function isSplitterDisabled(
  panes: readonly SplitPane[],
  index: number,
  splitter: SplitterConfig = {},
): boolean {
  const a = panes[index];
  const b = panes[index + 1];
  if (!a || !b) return true;
  return splitter.disabled === true || isLocked(a) || isLocked(b);
}

/** Accessibility and cursor state of a splitter. */
export function splitterState(
  panes: readonly SplitPane[],
  index: number,
  splitter: SplitterConfig = {},
  orientation: SplitOrientation = 'horizontal',
): SplitterState {
  const disabled = isSplitterDisabled(panes, index, splitter);
  return {
    disabled,
    ariaDisabled: disabled ? 'true' : undefined,
    tabIndex: disabled && splitter.focusableWhenDisabled !== true ? -1 : 0,
    cursor: disabled
      ? 'default'
      : orientation === 'horizontal'
        ? 'col-resize'
        : 'row-resize',
  };
}

/**
 * Moves the splitter by `delta` px (positive grows the first pane), clamped to
 * the min/max of both neighbours. Disabled splitters return unchanged sizes.
 */
export function resizeSplitter(
  panes: readonly SplitPane[],
  index: number,
  delta: number,
  splitter: SplitterConfig = {},
): number[] {
  const sizes = panes.map((p) => p.size);
  const a = panes[index];
  const b = panes[index + 1];
  if (!a || !b || Number.isNaN(delta) || isSplitterDisabled(panes, index, splitter)) {
    return sizes;
  }
  const [minA, maxA] = bounds(a);
  const [minB, maxB] = bounds(b);
  const lo = Math.max(minA - a.size, b.size - maxB);
  const hi = Math.min(maxA - a.size, b.size - minB);
  if (lo > hi) return sizes;
  const applied = Math.min(Math.max(delta, lo), hi);
  sizes[index] = a.size + applied;
  sizes[index + 1] = b.size - applied;
  return sizes;
}

/**
 * Keyboard resizing: arrows move `step` px (Shift: 10x), Home and End move the
 * splitter as far as the constraints allow. Unknown keys return unchanged sizes.
 */
export function resizeSplitterByKey(
  panes: readonly SplitPane[],
  index: number,
  key: string,
  shiftKey = false,
  splitter: SplitterConfig = {},
  step = 10,
): number[] {
  let delta: number;
  switch (key) {
    case 'ArrowLeft':
    case 'ArrowUp':
      delta = -step;
      break;
    case 'ArrowRight':
    case 'ArrowDown':
      delta = step;
      break;
    case 'Home':
      return resizeSplitter(panes, index, Number.NEGATIVE_INFINITY, splitter);
    case 'End':
      return resizeSplitter(panes, index, Number.POSITIVE_INFINITY, splitter);
    default:
      return panes.map((p) => p.size);
  }
  return resizeSplitter(panes, index, shiftKey ? delta * 10 : delta, splitter);
}

interface Item {
  pane: SplitPane;
  size: number;
}

function room(item: Item, direction: 1 | -1): number {
  if (item.pane.fixed) return 0;
  const [min, max] = bounds(item.pane);
  return Math.max(0, direction > 0 ? max - item.size : item.size - min);
}

function absorbInOrder(order: readonly Item[], amount: number, direction: 1 | -1): number {
  let remaining = amount;
  for (const item of order) {
    if (remaining <= EPSILON) break;
    const take = Math.min(remaining, room(item, direction));
    item.size += direction * take;
    remaining -= take;
  }
  return remaining;
}

function absorbProportionally(
  movable: readonly Item[],
  amount: number,
  direction: 1 | -1,
): number {
  let remaining = amount;
  let active = movable.filter((i) => room(i, direction) > EPSILON);
  for (let pass = 0; pass <= movable.length; pass++) {
    if (remaining <= EPSILON || active.length === 0) break;
    const budget = remaining;
    const total = active.reduce((sum, i) => sum + i.size, 0);
    let used = 0;
    for (const item of active) {
      const weight = total > 0 ? item.size / total : 1 / active.length;
      const take = Math.min(budget * weight, room(item, direction));
      item.size += direction * take;
      used += take;
    }
    remaining -= used;
    active = active.filter((i) => room(i, direction) > EPSILON);
  }
  return remaining;
}

function priorityOf(pane: SplitPane): number {
  const value = pane.resizePriority;
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

/**
 * Resizes the container to `containerSize` and distributes the difference
 * with the given policy. Returns the new sizes and the event detail for
 * `containerResize`. An invalid container size changes nothing.
 */
export function resizeContainer(
  panes: readonly SplitPane[],
  containerSize: number,
  policy: ResizePolicy = 'proportional',
): ContainerResizeEvent {
  const previousSize = panes.reduce((sum, p) => sum + p.size, 0);
  const items: Item[] = panes.map((pane) => ({ pane, size: pane.size }));
  if (!Number.isFinite(containerSize) || containerSize < 0) {
    return {
      policy,
      previousSize,
      containerSize: previousSize,
      delta: 0,
      overflow: 0,
      sizes: items.map((i) => i.size),
    };
  }
  const delta = containerSize - previousSize;
  let overflow = 0;
  if (Math.abs(delta) > EPSILON) {
    const direction: 1 | -1 = delta > 0 ? 1 : -1;
    const amount = Math.abs(delta);
    const movable = items.filter((i) => !i.pane.fixed);
    let remaining: number;
    switch (policy) {
      case 'priority':
        remaining = absorbInOrder(
          [...movable].sort((a, b) => priorityOf(a.pane) - priorityOf(b.pane)),
          amount,
          direction,
        );
        break;
      case 'first':
        remaining = absorbInOrder(movable, amount, direction);
        break;
      case 'last':
        remaining = absorbInOrder([...movable].reverse(), amount, direction);
        break;
      default:
        remaining = absorbProportionally(movable, amount, direction);
    }
    overflow = remaining > EPSILON ? direction * remaining : 0;
  }
  return {
    policy,
    previousSize,
    containerSize,
    delta,
    overflow,
    sizes: items.map((i) => i.size),
  };
}

export const DEFAULT_SPLITTER_SIZE = 4;
export const DEFAULT_HIT_AREA_SIZE = 8;
export const MIN_HIT_AREA_SIZE = 1;

export interface SplitterGeometry {
  /** Visual thickness in px; the only value that takes layout space. */
  size: number;
  /** Size of the pointer target in px, centred on the splitter. */
  hitAreaSize: number;
  /** Start of the hit area relative to the start of the splitter (<= 0). */
  hitOffset: number;
}

function finiteOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

export function splitterGeometry(size?: number, hitAreaSize?: number): SplitterGeometry {
  const thickness = Math.max(0, finiteOr(size, DEFAULT_SPLITTER_SIZE));
  const hit = Math.max(
    MIN_HIT_AREA_SIZE,
    thickness,
    finiteOr(hitAreaSize, DEFAULT_HIT_AREA_SIZE),
  );
  return { size: thickness, hitAreaSize: hit, hitOffset: (thickness - hit) / 2 };
}

/**
 * True when `position` (px along the split axis, relative to the start edge
 * of the splitter's layout box) lies within the hit area. Half-open range.
 */
export function isInSplitterHitArea(position: number, geometry: SplitterGeometry): boolean {
  return (
    position >= geometry.hitOffset &&
    position < geometry.hitOffset + geometry.hitAreaSize
  );
}

export interface HoverHighlight {
  enter(): void;
  leave(): void;
  /** Cancels a pending highlight without calling `onChange`. */
  dispose(): void;
}

/**
 * Hover state with a delay: `onChange(true)` fires after the delay, and
 * `onChange(false)` fires on leave. Leaving before the delay never highlights.
 */
export function createHoverHighlight(
  delayMs: number | (() => number),
  onChange: (hovered: boolean) => void,
): HoverHighlight {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let hovered = false;
  const cancel = (): void => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
  };
  const show = (): void => {
    timer = undefined;
    hovered = true;
    onChange(true);
  };
  return {
    enter() {
      if (hovered || timer !== undefined) return;
      const delay = typeof delayMs === 'function' ? delayMs() : delayMs;
      if (!Number.isFinite(delay) || delay <= 0) show();
      else timer = setTimeout(show, delay);
    },
    leave() {
      cancel();
      if (!hovered) return;
      hovered = false;
      onChange(false);
    },
    dispose() {
      cancel();
      hovered = false;
    },
  };
}

/** Theme tokens for splitter states. */
export const splitterTokens = [
  '--war-splitter-color',
  '--war-splitter-hover-color',
  '--war-splitter-active-color',
] as const;

/**
 * Base splitter CSS. Colours come from the tokens above; in forced-colors mode
 * system colours replace them, and the focus ring stays visible at any
 * thickness, including 0.
 */
export const splitterCss = `.war-splitter{position:relative;flex:none;background:var(--war-splitter-color,#c4c4c4);forced-color-adjust:none}
.war-splitter[data-hover="true"]{background:var(--war-splitter-hover-color,#2a6df4)}
.war-splitter[data-active="true"]{background:var(--war-splitter-active-color,#1a4fc0)}
.war-splitter:focus-visible{outline:2px solid var(--war-splitter-hover-color,#2a6df4);outline-offset:0}
.war-splitter-hit{position:absolute;z-index:1}
.war-splitter-hit[data-debug="true"]{background:rgba(220,38,38,.3)}
@media (forced-colors: active){.war-splitter{background:ButtonText}.war-splitter[data-hover="true"],.war-splitter[data-active="true"]{background:Highlight}.war-splitter:focus-visible{outline-color:Highlight}}`;