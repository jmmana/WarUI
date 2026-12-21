export type DashboardPreviewMode = 'in-place' | 'ghost' | 'clone';


/** F13: how the dragged panel is presented. */
export function dashboardDragPreview(mode: DashboardPreviewMode) {
  return {
    mode,
    movesReal: mode === 'in-place',
    dimsOriginal: mode !== 'in-place',
    followsPointer: mode !== 'ghost',
    translucent: mode === 'ghost',
  };
}


/** F14: lock a delta to an axis, optionally chosen from the first movement. */
export function dashboardLockAxis(
  dx: number,
  dy: number,
  axis: 'x' | 'y' | 'auto' | 'none',
  firstDx = dx,
  firstDy = dy,
): { dx: number; dy: number; axis: 'x' | 'y' | null } {
  let a: 'x' | 'y' | null = axis === 'x' || axis === 'y' ? axis : null;
  if (axis === 'auto') a = Math.abs(firstDx) >= Math.abs(firstDy) ? 'x' : 'y';
  if (a === 'x') return { dx, dy: 0, axis: a };
  if (a === 'y') return { dx: 0, dy, axis: a };
  return { dx, dy, axis: null };
}


export interface DashboardDragBounds {
  columns: number;
  maxRows?: number;
  rect?: { x: number; y: number; w: number; h: number };
}


/** F15: clamp (or reject) a target rect to the bounds. */
export function dashboardApplyBounds(
  target: { x: number; y: number; w: number; h: number },
  bounds: DashboardDragBounds,
  mode: 'clamp' | 'reject' = 'clamp',
): { x: number; y: number; w: number; h: number } | null {
  const box = bounds.rect ?? {
    x: 0,
    y: 0,
    w: bounds.columns,
    h: bounds.maxRows ?? Number.POSITIVE_INFINITY,
  };
  const x = Math.min(Math.max(target.x, box.x), box.x + box.w - target.w);
  const y = Math.min(Math.max(target.y, box.y), box.y + box.h - target.h);
  const out = { ...target, x, y };
  if (mode === 'reject' && (x !== target.x || y !== target.y)) return null;
  return out;
}


/** F16: live applies immediately, deferred never, otherwise debounced. */
export function dashboardCreateReflowScheduler(
  mode: 'live' | 'deferred',
  delay: number,
  timers: {
    set(fn: () => void, ms: number): unknown;
    clear(id: unknown): void;
  },
  apply: (cell: { x: number; y: number }) => void,
) {
  let pending: unknown;
  return {
    request(cell: { x: number; y: number }): 'applied' | 'scheduled' | 'skipped' {
      if (mode === 'deferred') return 'skipped';
      if (delay <= 0) {
        apply(cell);
        return 'applied';
      }
      if (pending !== undefined) timers.clear(pending);
      pending = timers.set(() => {
        pending = undefined;
        apply(cell);
      }, delay);
      return 'scheduled';
    },
    /** Deferred mode resolves on drop. */
    flush(cell: { x: number; y: number }) {
      if (pending !== undefined) timers.clear(pending);
      pending = undefined;
      apply(cell);
    },
  };
}


/** F17: evaluate canDrop and name the placeholder state. */
export function dashboardValidateDrop<T>(
  canDrop: ((ctx: T) => boolean) | undefined,
  ctx: T,
): { valid: boolean; placeholderClass: 'valid' | 'invalid'; revert: boolean } {
  const valid = canDrop ? canDrop(ctx) !== false : true;
  return { valid, placeholderClass: valid ? 'valid' : 'invalid', revert: !valid };
}


/** F18: drop animation settings. */
export function dashboardDropAnimation(
  prefersReducedMotion: boolean,
  duration = 200,
  easing = 'ease-out',
) {
  return prefersReducedMotion
    ? { animate: false, duration: 0, easing }
    : { animate: duration > 0, duration, easing };
}


/** F19: scroll velocity (px per frame) near an edge, signed. */
export function dashboardAutoScrollSpeed(
  pointer: number,
  start: number,
  end: number,
  edge = 48,
  maxSpeed = 24,
): number {
  if (pointer < start + edge) {
    const t = Math.min(1, (start + edge - pointer) / edge);
    return -Math.round(maxSpeed * t);
  }
  if (pointer > end - edge) {
    const t = Math.min(1, (pointer - (end - edge)) / edge);
    return Math.round(maxSpeed * t);
  }
  return 0;
}


/** F23: correct a pointer delta for a scaled ancestor. */
export function dashboardCorrectScale(dx: number, dy: number, scale: number): { dx: number; dy: number } {
  const s = scale > 0 ? scale : 1;
  return { dx: dx / s, dy: dy / s };
}


/** F24: mirror a horizontal delta or arrow key in RTL. */
export function dashboardMirrorDelta(dx: number, rtl: boolean): number {
  return rtl ? -dx : dx;
}


export function dashboardMirrorKey(key: string, rtl: boolean): string {
  if (!rtl) return key;
  return key === 'ArrowLeft' ? 'ArrowRight' : key === 'ArrowRight' ? 'ArrowLeft' : key;
}
