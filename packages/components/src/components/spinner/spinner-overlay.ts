/** Pure helpers behind the spinner's overlay, wrapper and loading-state timing features. */

const MAX_MS = 3600000;

/** Non-negative finite milliseconds; negative, NaN and missing values become 0. */
export function sanitizeMs(value: unknown, fallback = 0, max = MAX_MS): number {
  const number = typeof value === 'number' ? value : Number(value);
  if (value === undefined || value === null || !Number.isFinite(number))
    return fallback;
  return Math.min(Math.max(number, 0), max);
}

/**
 * Decides when a requested loading state becomes visible.
 * `delay` holds back the first show so short work never flashes it; `minDuration`
 * keeps it visible for a minimum once shown and queues the hide request.
 */
export class ShowGate {
  private visible = false;
  private shownAt = 0;
  private showTimer: ReturnType<typeof setTimeout> | undefined;
  private hideTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly onChange: (visible: boolean) => void) {}

  get shown(): boolean {
    return this.visible;
  }

  /** True while a show or a hide is waiting for its timer. */
  get pending(): boolean {
    return this.showTimer !== undefined || this.hideTimer !== undefined;
  }

  /** Applies the wanted state; returns the visible state after the call. */
  request(wanted: boolean, delay: number, minDuration: number): boolean {
    if (wanted) {
      this.clear('hide');
      if (this.visible || this.showTimer !== undefined) return this.visible;
      if (delay <= 0) this.set(true);
      else
        this.showTimer = setTimeout(() => {
          this.showTimer = undefined;
          this.set(true);
        }, delay);
      return this.visible;
    }
    this.clear('show');
    if (!this.visible || this.hideTimer !== undefined) return this.visible;
    const remaining = minDuration - (Date.now() - this.shownAt);
    if (remaining <= 0) this.set(false);
    else
      this.hideTimer = setTimeout(() => {
        this.hideTimer = undefined;
        this.set(false);
      }, remaining);
    return this.visible;
  }

  /** Stops the timers without changing the visible state. */
  dispose(): void {
    this.clear('show');
    this.clear('hide');
  }

  private clear(which: 'show' | 'hide'): void {
    if (which === 'show' && this.showTimer !== undefined) {
      clearTimeout(this.showTimer);
      this.showTimer = undefined;
    }
    if (which === 'hide' && this.hideTimer !== undefined) {
      clearTimeout(this.hideTimer);
      this.hideTimer = undefined;
    }
  }

  private set(visible: boolean): void {
    if (visible === this.visible) return;
    this.visible = visible;
    if (visible) this.shownAt = Date.now();
    this.onChange(visible);
  }
}

/** Handle of one acquired hold; releasing it twice does nothing. */
export interface WarSpinnerHandle {
  readonly released: boolean;
  release(): boolean;
}

/** Counts how many callers asked for a loader; each acquire needs its own release. */
export class HoldCounter {
  private readonly open: Handle[] = [];

  constructor(private readonly onChange: (count: number) => void) {}

  get count(): number {
    return this.open.length;
  }

  acquire(): WarSpinnerHandle {
    const handle = new Handle(this);
    this.open.push(handle);
    this.onChange(this.open.length);
    return handle;
  }

  /** Releases the handle, or the oldest open hold without one; false when nothing was open. */
  release(handle?: WarSpinnerHandle): boolean {
    const index =
      handle === undefined
        ? this.open.length > 0
          ? 0
          : -1
        : this.open.indexOf(handle as Handle);
    if (index < 0) return false;
    const [found] = this.open.splice(index, 1);
    found?.markReleased();
    this.onChange(this.open.length);
    return true;
  }

  /** Releases every open hold at once. */
  reset(): void {
    if (this.open.length === 0) return;
    for (const handle of this.open.splice(0)) handle.markReleased();
    this.onChange(0);
  }
}

class Handle implements WarSpinnerHandle {
  released = false;

  constructor(private readonly owner: HoldCounter) {}

  markReleased(): void {
    this.released = true;
  }

  release(): boolean {
    return this.owner.release(this);
  }
}

/** Elements next to the path from `node` up to `root`: everything inside `root` except the spinner's own branch. */
export function siblingsUpTo(node: Element, root: Element): Element[] {
  const result: Element[] = [];
  let current: Element = node;
  while (current !== root && current.parentElement) {
    for (const sibling of Array.from(current.parentElement.children))
      if (sibling !== current) result.push(sibling);
    current = current.parentElement;
  }
  return result;
}

/** Makes elements inert and remembers which ones it changed, so only those are restored. */
export class InertScope {
  private changed: Element[] = [];
  private focused: HTMLElement | undefined;

  get active(): boolean {
    return this.changed.length > 0 || this.focused !== undefined;
  }

  /** Blocks the elements; remembers a focused element inside them to restore later. */
  apply(elements: readonly Element[], doc: Document): void {
    for (const element of this.changed) element.removeAttribute('inert');
    this.changed = [];
    const current = doc.activeElement;
    if (
      current instanceof HTMLElement &&
      elements.some((element) => element.contains(current))
    )
      this.focused = current;
    for (const element of elements) {
      if (element.hasAttribute('inert')) continue;
      element.setAttribute('inert', '');
      this.changed.push(element);
    }
  }

  /** Unblocks and, when asked, gives focus back to the element that had it. */
  release(restoreFocus = true): void {
    for (const element of this.changed) element.removeAttribute('inert');
    this.changed = [];
    const focused = this.focused;
    this.focused = undefined;
    if (!restoreFocus || !focused || !focused.isConnected) return;
    const doc = focused.ownerDocument;
    if (doc.activeElement === null || doc.activeElement === doc.body)
      focused.focus({ preventScroll: true });
  }
}
