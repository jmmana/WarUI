/**
 * Resize lifecycle, collapse and auto-collapse for one splitter
 * (DOCK-A02-F10, F11 and F12, issue #290).
 *
 * Framework-free and DOM-free. A resizer controls the two panes next to one
 * splitter, measured in pixels along the split axis. Nested splits are built
 * by composing several resizers. The UI feeds pointer positions in as the
 * desired size of the "before" pane and draws what the resizer reports.
 *
 * Lifecycle:
 * - `startDrag()` locks the resize mode for the whole drag. Calling
 *   `setMode()` during a drag only affects the next drag.
 * - live mode: every `dragTo()` applies the sizes and emits `resize` with
 *   `isPreview: false`.
 * - ghost mode: `dragTo()` only moves the ghost position and emits `resize`
 *   with `isPreview: true`. Sizes change once, on `endDrag()`.
 * - collapse and expand caused by a drag are committed on `endDrag()` in both
 *   modes, so `cancelDrag()` (Escape) always restores the original state.
 * - `resizeBy()` (keyboard) always applies live, whatever the mode, and never
 *   auto-collapses.
 * - Container size changes go through `setTotal()` and emit no events.
 */
import { DockLayoutError } from './document-area.js';

export type ResizeMode = 'live' | 'ghost';
export type PanePosition = 'before' | 'after';

export interface SplitPane {
  id: string;
  /** Initial size in pixels. */
  size: number;
  minSize?: number | undefined;
  maxSize?: number | undefined;
  /** A fixed pane ignores auto-collapse. */
  fixed?: boolean | undefined;
  collapsible?: boolean | undefined;
  /** Size while collapsed. Default 0. Ignores minSize. */
  collapsedSize?: number | undefined;
  /**
   * Dragging the pane below this size and releasing collapses it. Only used
   * when the pane is collapsible and not fixed. Values above minSize are
   * clamped to minSize and reported through `warn`.
   */
  collapseThreshold?: number | undefined;
}

export interface SplitSizes {
  before: number;
  after: number;
}

export interface SplitResizerOptions {
  before: SplitPane;
  after: SplitPane;
  /** Default 'live'. */
  resizeMode?: ResizeMode | undefined;
  /** Default true. Gates `handleDoubleClick()` only. */
  collapseOnDoubleClick?: boolean | undefined;
  /** Pane collapsed by the double-click gesture. Default 'before'. */
  collapseTarget?: PanePosition | undefined;
  /** Sizes (px) of the "before" pane that the drag snaps to. */
  snapPoints?: readonly number[] | undefined;
  /** Snap distance in px. Default 8. */
  snapDistance?: number | undefined;
  /** Receives configuration warnings. Default: console.warn. */
  warn?: ((message: string) => void) | undefined;
}

export interface SplitResizeEvent {
  sizes: SplitSizes;
  /** True in ghost mode: the sizes are a preview and nothing was applied. */
  isPreview: boolean;
  /** Id of the pane that would collapse if the drag ended now. */
  collapsePreviewId: string | null;
}

export interface SplitResizeEndEvent {
  sizes: SplitSizes;
  canceled: boolean;
}

export interface SplitCollapseEvent {
  paneId: string;
  sizeBefore: number;
  sizeAfter: number;
  sizes: SplitSizes;
}

export interface SplitResizerEventMap {
  resize: SplitResizeEvent;
  resizeEnd: SplitResizeEndEvent;
  collapse: SplitCollapseEvent;
  expand: SplitCollapseEvent;
}

export interface SplitResizer {
  getSizes(): SplitSizes;
  getMode(): ResizeMode;
  /** Takes effect from the next drag. */
  setMode(mode: ResizeMode): void;
  isDragging(): boolean;
  /** Ghost line position (size of the "before" pane) while a ghost drag runs. */
  getGhostPosition(): number | null;
  /** Id of the pane that would collapse on release, or null. */
  getCollapsePreview(): string | null;
  isCollapsed(paneId: string): boolean;
  startDrag(): void;
  /** `position` is the desired size of the "before" pane in px. */
  dragTo(position: number): void;
  endDrag(): void;
  /** Cancels the drag and restores the original sizes. False if not dragging. */
  cancelDrag(): boolean;
  /** Keyboard resize: always live, clamped, never collapses. */
  resizeBy(delta: number): void;
  /** Escape cancels a drag, Enter toggles collapse. True if handled. */
  handleKeyDown(key: string): boolean;
  /** Double-click gesture. False when collapseOnDoubleClick is false. */
  handleDoubleClick(): boolean;
  /** Expands a collapsed pane, otherwise collapses the collapse target. */
  toggleCollapse(): boolean;
  collapsePane(paneId: string): boolean;
  expandPane(paneId: string): boolean;
  /** Container size changed. Collapsed panes stay collapsed. */
  setTotal(total: number): void;
  on<K extends keyof SplitResizerEventMap>(
    type: K,
    listener: (event: SplitResizerEventMap[K]) => void,
  ): () => void;
}

interface Plan {
  before: number;
  collapse: PanePosition | null;
  expand: PanePosition | null;
}

interface Drag {
  mode: ResizeMode;
  startSizes: SplitSizes;
  startCollapsed: PanePosition | null;
  plan: Plan | null;
}

const keys: readonly PanePosition[] = ['before', 'after'];

export function createSplitResizer(options: SplitResizerOptions): SplitResizer {
  const panes: Record<PanePosition, SplitPane> = {
    before: { ...options.before },
    after: { ...options.after },
  };
  if (panes.before.id === panes.after.id) {
    throw new DockLayoutError('The two panes of a split need distinct ids.');
  }
  let total = panes.before.size + panes.after.size;
  if (!Number.isFinite(total) || total < 0) {
    throw new DockLayoutError('Pane sizes must be finite, non-negative numbers.');
  }
  const warn = options.warn ?? ((message: string) => console.warn(message));
  let mode: ResizeMode = options.resizeMode ?? 'live';
  const snapPoints = options.snapPoints ?? [];
  const snapDistance = options.snapDistance ?? 8;
  let collapsed: PanePosition | null = null;
  const remembered: Record<PanePosition, number> = {
    before: panes.before.size,
    after: panes.after.size,
  };
  let drag: Drag | null = null;
  const listeners = new Map<keyof SplitResizerEventMap, Set<(e: unknown) => void>>();

  const min = (k: PanePosition): number => panes[k].minSize ?? 0;
  const max = (k: PanePosition): number => panes[k].maxSize ?? Number.POSITIVE_INFINITY;
  const collapsedSize = (k: PanePosition): number => panes[k].collapsedSize ?? 0;

  function clampBefore(b: number): number {
    const lo = Math.max(min('before'), total - max('after'), 0);
    const hi = Math.max(lo, Math.min(max('before'), total - min('after'), total));
    return Math.min(Math.max(b, lo), hi);
  }

  function sizesFor(k: PanePosition): SplitSizes {
    const cs = collapsedSize(k);
    return k === 'before'
      ? { before: cs, after: total - cs }
      : { before: total - cs, after: cs };
  }

  const desired = (k: PanePosition, b: number): number =>
    k === 'before' ? b : total - b;

  function snap(b: number): number {
    let best = b;
    let bestDistance = snapDistance;
    for (const point of snapPoints) {
      const distance = Math.abs(point - b);
      if (distance <= bestDistance) {
        best = point;
        bestDistance = distance;
      }
    }
    return best;
  }

  const thresholds: Partial<Record<PanePosition, number>> = {};
  for (const k of keys) {
    const pane = panes[k];
    if (
      !pane.collapsible ||
      pane.fixed ||
      pane.collapseThreshold === undefined ||
      !Number.isFinite(pane.collapseThreshold)
    ) {
      continue;
    }
    let threshold = Math.max(0, pane.collapseThreshold);
    if (threshold > min(k)) {
      warn(
        `collapseThreshold (${threshold}) of pane "${pane.id}" is greater than its minSize (${min(k)}); using minSize.`,
      );
      threshold = min(k);
    }
    thresholds[k] = threshold;
  }

  const initialBefore = clampBefore(panes.before.size);
  let sizes: SplitSizes = { before: initialBefore, after: total - initialBefore };

  const emit = <K extends keyof SplitResizerEventMap>(
    type: K,
    event: SplitResizerEventMap[K],
  ): void => {
    for (const listener of [...(listeners.get(type) ?? [])]) listener(event);
  };

  const copy = (s: SplitSizes): SplitSizes => ({ before: s.before, after: s.after });

  function keyOf(id: string): PanePosition {
    if (panes.before.id === id) return 'before';
    if (panes.after.id === id) return 'after';
    throw new DockLayoutError(`No pane with id "${id}".`);
  }

  function applyCollapse(k: PanePosition, sizeBefore: number): void {
    remembered[k] = sizeBefore;
    collapsed = k;
    sizes = sizesFor(k);
    emit('collapse', {
      paneId: panes[k].id,
      sizeBefore,
      sizeAfter: collapsedSize(k),
      sizes: copy(sizes),
    });
  }

  function doExpand(k: PanePosition, size: number): void {
    const b = clampBefore(k === 'before' ? size : total - size);
    collapsed = null;
    sizes = { before: b, after: total - b };
    emit('expand', {
      paneId: panes[k].id,
      sizeBefore: collapsedSize(k),
      sizeAfter: sizes[k],
      sizes: copy(sizes),
    });
  }

  function plan(d: Drag, position: number): Plan {
    const key = d.startCollapsed;
    if (key) {
      const threshold = thresholds[key];
      const size = desired(key, position);
      const expanding = threshold !== undefined ? size >= threshold : size > collapsedSize(key);
      if (!expanding) return { before: sizesFor(key).before, collapse: null, expand: null };
      return { before: clampBefore(snap(position)), collapse: null, expand: key };
    }
    let collapse: PanePosition | null = null;
    for (const k of keys) {
      const threshold = thresholds[k];
      if (threshold !== undefined && desired(k, position) < threshold) collapse = k;
    }
    return { before: clampBefore(snap(position)), collapse, expand: null };
  }

  function cancelDrag(): boolean {
    const d = drag;
    if (!d) return false;
    drag = null;
    sizes = copy(d.startSizes);
    emit('resizeEnd', { sizes: copy(sizes), canceled: true });
    return true;
  }

  function toggleCollapse(): boolean {
    if (drag) return false;
    if (collapsed) {
      doExpand(collapsed, remembered[collapsed]);
      return true;
    }
    const k = options.collapseTarget ?? 'before';
    if (!panes[k].collapsible) return false;
    applyCollapse(k, sizes[k]);
    return true;
  }

  return {
    getSizes: () => copy(sizes),
    getMode: () => mode,
    setMode(next) {
      mode = next;
    },
    isDragging: () => drag !== null,
    getGhostPosition() {
      const d = drag;
      if (!d || d.mode !== 'ghost') return null;
      return d.plan?.before ?? sizes.before;
    },
    getCollapsePreview() {
      const k = drag?.plan?.collapse;
      return k ? panes[k].id : null;
    },
    isCollapsed: (paneId) => collapsed !== null && panes[collapsed].id === paneId,

    startDrag() {
      if (drag) return;
      drag = { mode, startSizes: copy(sizes), startCollapsed: collapsed, plan: null };
    },

    dragTo(position) {
      const d = drag;
      if (!d || !Number.isFinite(position)) return;
      const p = plan(d, position);
      d.plan = p;
      const next: SplitSizes = { before: p.before, after: total - p.before };
      if (d.mode === 'live') sizes = next;
      const k = p.collapse;
      emit('resize', {
        sizes: copy(next),
        isPreview: d.mode === 'ghost',
        collapsePreviewId: k ? panes[k].id : null,
      });
    },

    endDrag() {
      const d = drag;
      if (!d) return;
      drag = null;
      const p = d.plan;
      if (p) {
        sizes = { before: p.before, after: total - p.before };
        if (p.collapse) {
          applyCollapse(p.collapse, d.startSizes[p.collapse]);
        } else if (p.expand) {
          doExpand(p.expand, p.expand === 'before' ? p.before : total - p.before);
        }
      }
      emit('resizeEnd', { sizes: copy(sizes), canceled: false });
    },

    cancelDrag,

    resizeBy(delta) {
      if (drag || collapsed || !Number.isFinite(delta)) return;
      const b = clampBefore(sizes.before + delta);
      if (b === sizes.before) return;
      sizes = { before: b, after: total - b };
      emit('resize', { sizes: copy(sizes), isPreview: false, collapsePreviewId: null });
      emit('resizeEnd', { sizes: copy(sizes), canceled: false });
    },

    handleKeyDown(key) {
      if (key === 'Escape') return cancelDrag();
      if (key === 'Enter') return toggleCollapse();
      return false;
    },

    handleDoubleClick() {
      if (options.collapseOnDoubleClick === false) return false;
      return toggleCollapse();
    },

    toggleCollapse,

    collapsePane(paneId) {
      const k = keyOf(paneId);
      if (!panes[k].collapsible) {
        throw new DockLayoutError(`Pane "${paneId}" is not collapsible.`);
      }
      if (drag || collapsed === k) return false;
      // Only one pane is collapsed at a time: the other one is restored first.
      if (collapsed) doExpand(collapsed, remembered[collapsed]);
      applyCollapse(k, sizes[k]);
      return true;
    },

    expandPane(paneId) {
      const k = keyOf(paneId);
      if (drag || collapsed !== k) return false;
      doExpand(k, remembered[k]);
      return true;
    },

    setTotal(next) {
      if (!Number.isFinite(next) || next < 0) {
        throw new DockLayoutError('The total size must be a finite, non-negative number.');
      }
      cancelDrag();
      const previous = total;
      total = next;
      if (collapsed) {
        sizes = sizesFor(collapsed);
      } else {
        const b = clampBefore(previous > 0 ? (sizes.before * next) / previous : next / 2);
        sizes = { before: b, after: total - b };
      }
    },

    on(type, listener) {
      const set = listeners.get(type) ?? new Set<(e: unknown) => void>();
      listeners.set(type, set);
      const fn = listener as (e: unknown) => void;
      set.add(fn);
      return () => {
        set.delete(fn);
      };
    },
  };
}