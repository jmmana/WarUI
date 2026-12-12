import { itemPixelRect, snapToCell, type GridGeometry } from './grid-geometry.js';

/** Selector that never starts a drag (form controls and links). */
export const dashboardDefaultCancelSelector =
  'button, input, select, textarea, a[href], [contenteditable="true"], [data-no-drag]';

interface Closest {
  closest(selector: string): unknown;
}

export interface DashboardDragStartOptions {
  handle?: string;
  cancel?: string;
}

/** F02 + F03: may a pointer press on `target` begin a drag? */
export function dashboardCanStartDrag(
  target: Closest,
  panel: unknown,
  options: DashboardDragStartOptions = {},
): boolean {
  const cancel = options.cancel
    ? `${dashboardDefaultCancelSelector}, ${options.cancel}`
    : dashboardDefaultCancelSelector;
  const blocked = target.closest(cancel);
  if (blocked && blocked !== panel) return false;
  if (!options.handle) return true;
  const hit = target.closest(options.handle);
  return Boolean(hit);
}

/** F01: the cell a panel lands on after moving by a pixel delta. */
export function dashboardDragCell(
  geometry: GridGeometry,
  origin: { x: number; y: number; w: number; h: number },
  dx: number,
  dy: number,
): { x: number; y: number } {
  const rect = itemPixelRect(geometry, origin);
  const cell = snapToCell(
    geometry,
    rect.left + dx + (geometry.columnWidths[0] ?? 0) / 2,
    rect.top + dy + geometry.rowHeight / 2,
  );
  return { x: cell.x, y: cell.y };
}

/** F04: pixel rectangle of the placeholder for a target cell rect. */
export function dashboardPlaceholderRect(
  geometry: GridGeometry,
  target: { x: number; y: number; w: number; h: number },
) {
  return itemPixelRect(geometry, target);
}

/** F05: snap a value to a step (0.5 means half cells). */
export function dashboardSnapValue(value: number, step = 1): number {
  const s = step > 0 ? step : 1;
  return Math.round(value / s) * s;
}

/** F06: effective drag capabilities of a panel. */
export function dashboardPanelDragPolicy(panel: {
  static?: boolean;
  locked?: boolean;
  draggable?: boolean;
}): { draggable: boolean; displaceable: boolean } {
  const frozen = Boolean(panel.static || panel.locked);
  return {
    draggable: !frozen && panel.draggable !== false,
    displaceable: !panel.static,
  };
}

/** F07: touch-action for a handle or body surface. */
export function dashboardTouchAction(isHandle: boolean, pointerType: string): string {
  if (pointerType !== 'touch') return 'auto';
  return isHandle ? 'none' : 'pan-y';
}

/** F08: pointer types allowed to start a drag. */
export function dashboardPointerTypeAllowed(
  type: string,
  allowed: readonly string[] = ['mouse', 'touch', 'pen'],
): boolean {
  return allowed.includes(type);
}

/** F09: has the pointer travelled far enough to start a drag? */
export function dashboardDragThresholdPassed(dx: number, dy: number, threshold = 4): boolean {
  return Math.hypot(dx, dy) >= threshold;
}

export interface DashboardHoldState {
  status: 'waiting' | 'active' | 'aborted';
  elapsed: number;
}

/** F10: press-and-hold tracker with a movement tolerance. */
export function dashboardCreateHoldTracker(delay: number, tolerance = 8) {
  let status: DashboardHoldState['status'] = delay <= 0 ? 'active' : 'waiting';
  let elapsed = 0;
  return {
    advance(ms: number, dx = 0, dy = 0): DashboardHoldState {
      if (status === 'waiting') {
        if (Math.hypot(dx, dy) > tolerance) status = 'aborted';
        else {
          elapsed += ms;
          if (elapsed >= delay) status = 'active';
        }
      }
      return { status, elapsed };
    },
    state: (): DashboardHoldState => ({ status, elapsed }),
  };
}

export type DashboardDragEventName =
  | 'beforeDragStart'
  | 'dragStart'
  | 'dragMove'
  | 'dragOver'
  | 'beforeDrop'
  | 'dragEnd'
  | 'dragCancel';

export interface DashboardDragEvent {
  type: DashboardDragEventName;
  id: string;
  [key: string]: unknown;
}

/** F11: lifecycle emitter whose before-events can veto. */
export function dashboardCreateDragEvents() {
  const handlers = new Map<DashboardDragEventName, Array<(e: DashboardDragEvent) => boolean | void>>();
  return {
    on(name: DashboardDragEventName, fn: (e: DashboardDragEvent) => boolean | void) {
      handlers.set(name, [...(handlers.get(name) ?? []), fn]);
    },
    /** Returns false when a before-event was vetoed. */
    emit(name: DashboardDragEventName, payload: Omit<DashboardDragEvent, 'type'>): boolean {
      const event = { ...payload, type: name } as DashboardDragEvent;
      let allowed = true;
      for (const fn of handlers.get(name) ?? []) {
        if (fn(event) === false && name.startsWith('before')) allowed = false;
      }
      return allowed;
    },
  };
}

/** F12 + F20: what a key does during a drag. */
export function dashboardDragKeyAction(
  key: string,
  grabbed: boolean,
): 'grab' | 'drop' | 'cancel' | 'move' | 'none' {
  if (!grabbed) return key === ' ' || key === 'Enter' ? 'grab' : 'none';
  if (key === 'Escape') return 'cancel';
  if (key === 'Enter' || key === ' ') return 'drop';
  return key.startsWith('Arrow') ? 'move' : 'none';
}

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

/** F20: apply an arrow key to a cell, in snap steps. */
export function dashboardKeyboardMove(
  cell: { x: number; y: number },
  key: string,
  step = 1,
  rtl = false,
): { x: number; y: number } {
  const k = dashboardMirrorKey(key, rtl);
  const d = k === 'ArrowLeft' ? [-step, 0] : k === 'ArrowRight' ? [step, 0] : k === 'ArrowUp' ? [0, -step] : k === 'ArrowDown' ? [0, step] : [0, 0];
  return { x: Math.max(0, cell.x + d[0]!), y: Math.max(0, cell.y + d[1]!) };
}

export interface DashboardDragMessages {
  start: string;
  move: string;
  collision: string;
  invalid: string;
  drop: string;
  cancel: string;
}

export const dashboardDefaultDragMessages: DashboardDragMessages = {
  start: '{title} picked up. Row {row}, column {col}.',
  move: '{title} moved to row {row}, column {col}.',
  collision: '{title} overlaps {other}; it will move.',
  invalid: '{title} cannot be dropped at row {row}, column {col}.',
  drop: '{title} dropped at row {row}, column {col}.',
  cancel: '{title} returned to row {row}, column {col}.',
};

/** F21: build a localisable announcement. */
export function dashboardAnnounceDrag(
  kind: keyof DashboardDragMessages,
  vars: Record<string, string | number>,
  messages: Partial<DashboardDragMessages> = {},
): string {
  const tpl = messages[kind] ?? dashboardDefaultDragMessages[kind];
  return tpl.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
}

export type DashboardDragEndReason = 'pointercancel' | 'lostcapture' | 'blur' | 'hidden' | 'unmount' | 'escape' | 'drop';

/** F22: one-pointer drag session that survives interruptions. */
export function dashboardCreateDragSession() {
  let pointer: number | null = null;
  let ended: DashboardDragEndReason | null = null;
  return {
    begin(pointerId: number): boolean {
      if (pointer !== null) return false;
      pointer = pointerId;
      ended = null;
      return true;
    },
    accepts: (pointerId: number) => pointer === pointerId,
    end(reason: DashboardDragEndReason): { commit: boolean } | null {
      if (pointer === null) return null;
      pointer = null;
      ended = reason;
      return { commit: reason === 'drop' };
    },
    active: () => pointer !== null,
    lastReason: () => ended,
  };
}

export interface DashboardDragState {
  id: string;
  origin: { x: number; y: number };
  cell: { x: number; y: number };
}

/** F25: programmatic drag control. */
export function dashboardCreateDragController(
  position: (id: string) => { x: number; y: number } | undefined,
  commit: (id: string, cell: { x: number; y: number }) => void,
) {
  let state: DashboardDragState | null = null;
  return {
    start(id: string): boolean {
      const origin = position(id);
      if (!origin || state) return false;
      state = { id, origin, cell: { ...origin } };
      return true;
    },
    move(cell: { x: number; y: number }): boolean {
      if (!state) return false;
      state = { ...state, cell: { ...cell } };
      return true;
    },
    drop(): boolean {
      if (!state) return false;
      commit(state.id, state.cell);
      state = null;
      return true;
    },
    cancel(): boolean {
      if (!state) return false;
      state = null;
      return true;
    },
    state: (): DashboardDragState | null => state,
  };
}

/** F26: coalesce updates to one per frame. */
export function dashboardCreateFrameBatcher(
  raf: (fn: () => void) => unknown,
  run: (latest: { x: number; y: number }) => void,
) {
  let latest: { x: number; y: number } | null = null;
  let queued = false;
  return {
    push(point: { x: number; y: number }) {
      latest = point;
      if (queued) return;
      queued = true;
      raf(() => {
        queued = false;
        if (latest) run(latest);
      });
    },
  };
}

/** F26: spatial hash for collision candidates. */
export function dashboardCreateSpatialIndex(
  items: ReadonlyArray<{ id: string; x: number; y: number; w: number; h: number }>,
  bucket = 4,
) {
  const grid = new Map<string, string[]>();
  const key = (cx: number, cy: number) => `${cx},${cy}`;
  const cells = (r: { x: number; y: number; w: number; h: number }) => {
    const out: string[] = [];
    for (let cx = Math.floor(r.x / bucket); cx <= Math.floor((r.x + r.w - 1) / bucket); cx++)
      for (let cy = Math.floor(r.y / bucket); cy <= Math.floor((r.y + r.h - 1) / bucket); cy++)
        out.push(key(cx, cy));
    return out;
  };
  for (const item of items)
    for (const k of cells(item)) grid.set(k, [...(grid.get(k) ?? []), item.id]);
  return {
    query(rect: { x: number; y: number; w: number; h: number }): string[] {
      const ids = new Set<string>();
      for (const k of cells(rect)) for (const id of grid.get(k) ?? []) ids.add(id);
      return [...ids].filter((id) => {
        const i = items.find((p) => p.id === id)!;
        return i.x < rect.x + rect.w && rect.x < i.x + i.w && i.y < rect.y + rect.h && rect.y < i.y + i.h;
      });
    },
  };
}
