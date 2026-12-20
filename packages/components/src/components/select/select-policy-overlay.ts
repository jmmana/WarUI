export type SelectPortalTarget = string;


export function selectPortalTarget(
  appendTo: SelectPortalTarget,
  doc: Pick<Document, 'querySelector' | 'body'>,
): { kind: 'inline' } | { kind: 'element'; element: Element } {
  if (appendTo === 'inline') return { kind: 'inline' };
  if (appendTo === 'body') return { kind: 'element', element: doc.body };
  const found = doc.querySelector(appendTo);
  return found
    ? { kind: 'element', element: found }
    : { kind: 'element', element: doc.body };
}


export interface SelectRect {
  top: number;
  bottom: number;
  left: number;
  right: number;
}


/** Intersection of the viewport and a custom boundary. */
export function selectCollisionArea(
  viewport: SelectRect,
  boundary?: SelectRect,
): SelectRect {
  if (!boundary) return viewport;
  return {
    top: Math.max(viewport.top, boundary.top),
    left: Math.max(viewport.left, boundary.left),
    bottom: Math.min(viewport.bottom, boundary.bottom),
    right: Math.min(viewport.right, boundary.right),
  };
}


/** Coordinates for `absolute` (relative to the offset parent) or `fixed` (viewport). */
export function selectPositionCoordinates(
  strategy: 'absolute' | 'fixed',
  anchor: SelectRect,
  offsetParent: {
    top: number;
    left: number;
    scrollTop?: number;
    scrollLeft?: number;
  },
) {
  if (strategy === 'fixed')
    return { position: strategy, top: anchor.bottom, left: anchor.left };
  return {
    position: strategy,
    top: anchor.bottom - offsetParent.top + (offsetParent.scrollTop ?? 0),
    left: anchor.left - offsetParent.left + (offsetParent.scrollLeft ?? 0),
  };
}


export const selectInlineListbox = (mode: 'popup' | 'inline') => ({
  open: mode === 'inline',
  popup: mode === 'popup',
  positioned: mode === 'popup',
});


/** Shared stack: dismissals reach only the topmost layer. */
export function selectOverlayStack() {
  const layers: { id: string; close: () => void }[] = [];
  return {
    push(id: string, close: () => void) {
      layers.push({ id, close });
      return layers.length;
    },
    dismiss() {
      const top = layers.pop();
      top?.close();
      return top?.id;
    },
    outsideClick(insideOf: string) {
      const top = layers.at(-1);
      if (!top || top.id === insideOf) return undefined;
      return this.dismiss();
    },
    get depth() {
      return layers.length;
    },
    get top() {
      return layers.at(-1)?.id;
    },
  };
}


/** Folds rapid open/close requests into the latest one; emits only real changes. */
export function selectToggleReconciler(initial = false) {
  let current = initial;
  let target = initial;
  const events: string[] = [];
  return {
    request(open: boolean) {
      target = open;
    },
    settle() {
      if (target !== current) {
        current = target;
        events.push(current ? 'open' : 'close');
      }
      return current;
    },
    events,
  };
}


/** Distinguishes a tap from a scroll by finger travel. */
export function selectTouchIntent(
  start: { x: number; y: number },
  end: { x: number; y: number },
  threshold = 10,
): 'tap' | 'scroll' {
  return Math.hypot(end.x - start.x, end.y - start.y) > threshold
    ? 'scroll'
    : 'tap';
}


export const selectNeedsNextPage = (
  active: number,
  loaded: number,
  margin = 1,
  done = false,
) => !done && active >= loaded - 1 - margin;


/** Keeps the active value while new options are appended. */
export function selectKeepActive(
  before: readonly string[],
  active: number,
  after: readonly string[],
) {
  const value = before[active];
  const at = value === undefined ? -1 : after.indexOf(value);
  return at < 0 ? 0 : at;
}


export function selectShortcutReference(
  defaults: Record<string, string>,
  custom: Record<string, string> = {},
): { keys: string; action: string }[] {
  return Object.entries({ ...defaults, ...custom }).map(([keys, action]) => ({
    keys,
    action,
  }));
}
