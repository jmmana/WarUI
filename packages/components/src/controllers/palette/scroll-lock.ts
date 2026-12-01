import { lockScroll } from '../overlay/scroll-lock.js';

export interface ScrollLockOptions {
  /** Scroll container to lock. Defaults to the document's root element. */
  scrollLockTarget?: HTMLElement;
  /** Pads the target by the scrollbar width so content does not shift. Defaults to true. */
  compensateGutter?: boolean;
}

interface Lock {
  count: number;
  release: () => void;
}

/** One lock record per locked element, so overlapping locks are reference-counted. */
const locks = new WeakMap<HTMLElement, Lock>();

function px(value: string | undefined): number {
  return Number.parseFloat(value ?? '') || 0;
}

function restore(style: CSSStyleDeclaration, name: string, value: string): void {
  if (value) style.setProperty(name, value);
  else style.removeProperty(name);
}

function engage(
  document: Document,
  target: HTMLElement,
  compensate: boolean,
): () => void {
  const root = document.documentElement;
  const isRoot = target === root;
  const view = document.defaultView;
  const computed = view?.getComputedStyle(target);

  // Measure before overflow changes, because the scrollbar disappears afterwards.
  let gutter = 0;
  if (compensate) {
    gutter = isRoot
      ? (view?.innerWidth ?? 0) - root.clientWidth
      : target.offsetWidth -
        target.clientWidth -
        px(computed?.borderLeftWidth) -
        px(computed?.borderRightWidth);
  }
  gutter = Number.isFinite(gutter) ? Math.max(0, gutter) : 0;

  const side = computed?.direction === 'rtl' ? 'padding-left' : 'padding-right';
  const padding = px(computed?.getPropertyValue(side));
  const style = target.style;
  const saved = {
    side: style.getPropertyValue(side),
    overscroll: style.getPropertyValue('overscroll-behavior'),
    overflow: style.getPropertyValue('overflow'),
  };

  // The root element reuses the shared overlay lock so both stay consistent.
  const unlockRoot = isRoot ? lockScroll(document) : undefined;
  if (!isRoot) style.setProperty('overflow', 'hidden');
  style.setProperty('overscroll-behavior', 'contain');
  if (gutter > 0) style.setProperty(side, `${padding + gutter}px`);

  return () => {
    restore(style, side, saved.side);
    restore(style, 'overscroll-behavior', saved.overscroll);
    if (unlockRoot) unlockRoot();
    else restore(style, 'overflow', saved.overflow);
  };
}

/**
 * Locks background scrolling and returns an idempotent release function.
 * Locks on the same target are reference-counted: the target is unlocked only
 * when every lock has been released. Options of the first lock win.
 * Scrolling inside descendants, zooming and assistive-technology scrolling stay available.
 */
export function acquireScrollLock(
  document: Document,
  options: ScrollLockOptions = {},
): () => void {
  const target = options.scrollLockTarget ?? document.documentElement;
  let lock = locks.get(target);
  if (!lock) {
    lock = {
      count: 0,
      release: engage(document, target, options.compensateGutter ?? true),
    };
    locks.set(target, lock);
  }
  lock.count++;
  const held = lock;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    held.count--;
    if (held.count > 0) return;
    locks.delete(target);
    held.release();
  };
}