/** Pointer, touch and outside-press helpers for WarMultiSelect (pure, no element access except where named). */

export type MultiSelectPointerType = 'mouse' | 'pen' | 'touch';

export function multiSelectPointerType(type: string): MultiSelectPointerType {
  return type === 'touch' || type === 'pen' ? type : 'mouse';
}

/** Hover-driven active option and drag-select belong to mouse and pen only (A13-F22). */
export function multiSelectSupportsHover(
  type: MultiSelectPointerType,
): boolean {
  return type !== 'touch';
}

/** True when a finger travelled farther than the slop distance (A13-F09). */
export function multiSelectExceededSlop(
  from: { x: number; y: number },
  to: { x: number; y: number },
  slop = 10,
): boolean {
  return Math.hypot(to.x - from.x, to.y - from.y) > slop;
}

/** Scroll speed in px per frame near the top or bottom edge of a panel; 0 away from the edges (A13-F07). */
export function multiSelectAutoScrollSpeed(
  pointerY: number,
  top: number,
  bottom: number,
  edge = 32,
  maxSpeed = 24,
): number {
  if (pointerY < top + edge) {
    const depth = Math.min(1, (top + edge - pointerY) / edge);
    return -Math.max(1, Math.round(depth * maxSpeed));
  }
  if (pointerY > bottom - edge) {
    const depth = Math.min(1, (pointerY - (bottom - edge)) / edge);
    return Math.max(1, Math.round(depth * maxSpeed));
  }
  return 0;
}

/** Whether a press path counts as inside: the host or an ignored element or selector (A13-F15, F16, F17). */
export function multiSelectIsInsidePress(
  path: readonly EventTarget[],
  host: EventTarget,
  ignore: readonly (string | Element)[] = [],
): boolean {
  if (path.includes(host)) return true;
  return ignore.some((rule) =>
    typeof rule === 'string'
      ? path.some((n) => n instanceof Element && n.matches(rule))
      : path.includes(rule),
  );
}

/** Whether focus moved into an iframe, which never delivers pointer events to the parent (A13-F18). */
export function multiSelectFocusInIframe(doc: Document): boolean {
  return doc.activeElement?.tagName === 'IFRAME';
}

let lockCount = 0;
let saved: { overflow: string; padding: string } | undefined;

/** Locks page scroll, compensating for the scrollbar width; returns the unlock function (A13-F19). */
export function multiSelectLockScroll(doc: Document): () => void {
  const root = doc.documentElement;
  if (lockCount === 0) {
    saved = {
      overflow: root.style.overflow,
      padding: root.style.paddingInlineEnd,
    };
    const bar = Math.max(
      0,
      (doc.defaultView?.innerWidth ?? 0) - root.clientWidth,
    );
    if (bar > 0) {
      const current =
        Number.parseFloat(
          doc.defaultView?.getComputedStyle(root).paddingInlineEnd ?? '0',
        ) || 0;
      root.style.paddingInlineEnd = `${current + bar}px`;
    }
    root.style.overflow = 'hidden';
  }
  lockCount++;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    lockCount--;
    if (lockCount === 0 && saved) {
      root.style.overflow = saved.overflow;
      root.style.paddingInlineEnd = saved.padding;
      saved = undefined;
    }
  };
}

/** Fires a callback after the pointer has stayed down for `ms`; cancel clears it (A13-F10, F11, F13). */
export class MultiSelectLongPress {
  private timer: ReturnType<typeof setTimeout> | undefined;
  constructor(public ms = 500) {}
  get pending(): boolean {
    return this.timer !== undefined;
  }
  start(fire: () => void): void {
    this.cancel();
    this.timer = setTimeout(() => {
      this.timer = undefined;
      fire();
    }, this.ms);
  }
  cancel(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
  }
}

export type MultiSelectGesture =
  'click' | 'range' | 'modifier' | 'drag' | 'tap';

/** Context handed to `beforePointerSelect` (A13-F24). */
export interface MultiSelectPointerContext {
  value: unknown;
  gesture: MultiSelectGesture;
  pointerType: MultiSelectPointerType;
  /** Result indexes a range or drag would change. */
  range?: readonly number[];
  /** Whether the gesture would select or deselect. */
  selecting: boolean;
}

/** Whether a reorder is allowed: pinned tags neither move nor get displaced (A13-F14). */
export function multiSelectCanReorder(
  values: readonly unknown[],
  from: number,
  to: number,
  pinned: ReadonlySet<unknown>,
  validate?: (from: number, to: number, values: readonly unknown[]) => boolean,
): boolean {
  if (from === to || from < 0 || to < 0) return false;
  if (from >= values.length || to >= values.length) return false;
  if (pinned.has(values[from]) || pinned.has(values[to])) return false;
  const [lo, hi] = from < to ? [from, to] : [to, from];
  for (let i = lo; i <= hi; i++) if (pinned.has(values[i])) return false;
  return validate ? validate(from, to, values) : true;
}

/** Contextual actions of a tag menu (A13-F11). */
export type MultiSelectTagAction = 'remove' | 'start' | 'end' | 'pin';

export function multiSelectTagActions(
  index: number,
  count: number,
  pinned: boolean,
): MultiSelectTagAction[] {
  const out: MultiSelectTagAction[] = ['remove'];
  if (!pinned && index > 0) out.push('start');
  if (!pinned && index < count - 1) out.push('end');
  out.push('pin');
  return out;
}

/** Index of the chip under a pointer x, clamped to the strip (A13-F13). */
export function multiSelectTouchTarget(
  spans: readonly { left: number; right: number }[],
  x: number,
): number {
  if (spans.length === 0) return -1;
  for (let i = 0; i < spans.length; i++) {
    const s = spans[i];
    if (s && x >= s.left && x <= s.right) return i;
  }
  return x < (spans[0]?.left ?? 0) ? 0 : spans.length - 1;
}
