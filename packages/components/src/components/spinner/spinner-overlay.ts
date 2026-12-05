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

const inertCounts = new WeakMap<Element, number>();

/** Makes elements inert and remembers which ones it changed, so only those are restored. */
export class InertScope {
  private changed: Element[] = [];
  private focused: HTMLElement | undefined;

  get active(): boolean {
    return this.changed.length > 0 || this.focused !== undefined;
  }

  /** Blocks the elements; remembers a focused element inside them to restore later. */
  apply(elements: readonly Element[], doc: Document): void {
    this.unmarkChanged();
    const current = doc.activeElement;
    if (
      current instanceof HTMLElement &&
      elements.some((element) => element.contains(current))
    )
      this.focused = current;
    for (const element of elements) {
      const count = inertCounts.get(element) ?? 0;
      if (count === 0 && element.hasAttribute('inert')) continue;
      inertCounts.set(element, count + 1);
      element.setAttribute('inert', '');
      this.changed.push(element);
    }
  }

  /** Unblocks and, when asked, gives focus back to the element that had it. */
  release(restoreFocus = true): void {
    this.unmarkChanged();
    const focused = this.focused;
    this.focused = undefined;
    if (!restoreFocus || !focused || !focused.isConnected) return;
    const doc = focused.ownerDocument;
    if (doc.activeElement === null || doc.activeElement === doc.body)
      focused.focus({ preventScroll: true });
  }

  private unmarkChanged(): void {
    for (const element of this.changed) {
      const next = Math.max(0, (inertCounts.get(element) ?? 1) - 1);
      if (next === 0) {
        inertCounts.delete(element);
        element.removeAttribute('inert');
      } else {
        inertCounts.set(element, next);
      }
    }
    this.changed = [];
  }
}

export const ANCHOR_PLACEMENTS = [
  'center',
  'top',
  'bottom',
  'start',
  'end',
  'top-start',
  'top-end',
  'bottom-start',
  'bottom-end',
] as const;

export type WarSpinnerPlacement = (typeof ANCHOR_PLACEMENTS)[number];

export interface AnchorRect {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

/** Computes logical viewport coordinates and CSS transform for an anchored spinner. */
export function computeAnchorPosition(
  rect: AnchorRect,
  placement: WarSpinnerPlacement,
  rtl: boolean,
  viewportWidth = 0,
  gap = 8,
): { top: number; start: number; transform: string } {
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const startOf = (physicalX: number): number =>
    rtl ? viewportWidth - physicalX : physicalX;
  const centerShiftX = rtl ? '50%' : '-50%';
  const toEndShiftX = rtl ? '100%' : '-100%';
  switch (placement) {
    case 'top':
      return {
        top: rect.top - gap,
        start: startOf(centerX),
        transform: `translate(${centerShiftX}, -100%)`,
      };
    case 'bottom':
      return {
        top: rect.bottom + gap,
        start: startOf(centerX),
        transform: `translate(${centerShiftX}, 0%)`,
      };
    case 'start':
      return {
        top: centerY,
        start: startOf(rtl ? rect.right + gap : rect.left - gap),
        transform: `translate(${toEndShiftX}, -50%)`,
      };
    case 'end':
      return {
        top: centerY,
        start: startOf(rtl ? rect.left - gap : rect.right + gap),
        transform: 'translate(0%, -50%)',
      };
    case 'top-start':
      return {
        top: rect.top - gap,
        start: startOf(rtl ? rect.right : rect.left),
        transform: 'translate(0%, -100%)',
      };
    case 'top-end':
      return {
        top: rect.top - gap,
        start: startOf(rtl ? rect.left : rect.right),
        transform: `translate(${toEndShiftX}, -100%)`,
      };
    case 'bottom-start':
      return {
        top: rect.bottom + gap,
        start: startOf(rtl ? rect.right : rect.left),
        transform: 'translate(0%, 0%)',
      };
    case 'bottom-end':
      return {
        top: rect.bottom + gap,
        start: startOf(rtl ? rect.left : rect.right),
        transform: `translate(${toEndShiftX}, 0%)`,
      };
    default:
      return {
        top: centerY,
        start: startOf(centerX),
        transform: `translate(${centerShiftX}, -50%)`,
      };
  }
}

/** True when `element` is connected and neither it nor an ancestor is hidden via attribute or CSS. */
export function isAnchorVisible(
  element: Element | null | undefined,
  view?: Window | null,
): boolean {
  if (!element || !element.isConnected) return false;
  let current: Element | null = element;
  while (current) {
    if (current.hasAttribute('hidden')) return false;
    const style = view?.getComputedStyle?.(current);
    if (style && (style.display === 'none' || style.visibility === 'hidden'))
      return false;
    current = current.parentElement;
  }
  return true;
}

/** Manages busy/disabled state, width preservation, and click suppression on a target button. */
export class ButtonScope {
  private button: HTMLElement | undefined;
  private capturedWidth = 0;
  private prevBusy: string | null = null;
  private prevDisabled: string | null = null;
  private prevMinInlineSize = '';
  private prevInlineSize = '';
  private hiddenElements: { element: HTMLElement; prevHidden: HTMLElement['hidden'] }[] = [];
  private hiddenTexts: { node: Text; prevValue: string }[] = [];

  get target(): HTMLElement | undefined {
    return this.button;
  }

  capture(button: HTMLElement): number {
    if (this.button === button && this.capturedWidth > 0)
      return this.capturedWidth;
    const rectWidth = button.getBoundingClientRect?.().width ?? 0;
    const width = rectWidth > 0 ? rectWidth : button.offsetWidth;
    if (width > 0) this.capturedWidth = width;
    return width;
  }

  apply(
    button: HTMLElement,
    options: {
      preserveWidth: boolean;
      lockInlineSize: boolean;
      width?: number;
      hideSiblings: boolean;
      owner: Element;
    },
  ): void {
    if (this.button !== button) {
      this.release();
      this.button = button;
      this.prevBusy = button.getAttribute('aria-busy');
      this.prevDisabled = button.getAttribute('aria-disabled');
      this.prevMinInlineSize = button.style.minInlineSize;
      this.prevInlineSize = button.style.inlineSize;
      if (options.width && options.width > 0) this.capturedWidth = options.width;
      else this.capture(button);
      button.addEventListener('click', this.blockClick, true);
      button.addEventListener('keydown', this.blockKeydown, true);
    }
    button.setAttribute('aria-busy', 'true');
    button.setAttribute('aria-disabled', 'true');
    const width = this.capturedWidth;
    if (options.preserveWidth && width > 0) {
      button.style.minInlineSize = `${width}px`;
      button.style.inlineSize = options.lockInlineSize
        ? `${width}px`
        : this.prevInlineSize;
    } else {
      button.style.minInlineSize = this.prevMinInlineSize;
      button.style.inlineSize = this.prevInlineSize;
    }
    this.restoreSiblings();
    if (options.hideSiblings && button !== options.owner) {
      for (const node of Array.from(button.childNodes)) {
        if (node === options.owner) continue;
        if (node.nodeType === 1) {
          const el = node as HTMLElement;
          this.hiddenElements.push({ element: el, prevHidden: el.hidden });
          el.hidden = true;
        } else if (node.nodeType === 3 && (node.nodeValue ?? '').trim() !== '') {
          const text = node as Text;
          this.hiddenTexts.push({ node: text, prevValue: text.nodeValue ?? '' });
          text.nodeValue = '';
        }
      }
    }
  }

  release(): void {
    if (!this.button) return;
    const button = this.button;
    this.button = undefined;
    this.capturedWidth = 0;
    button.removeEventListener('click', this.blockClick, true);
    button.removeEventListener('keydown', this.blockKeydown, true);
    if (this.prevBusy === null) button.removeAttribute('aria-busy');
    else button.setAttribute('aria-busy', this.prevBusy);
    if (this.prevDisabled === null) button.removeAttribute('aria-disabled');
    else button.setAttribute('aria-disabled', this.prevDisabled);
    button.style.minInlineSize = this.prevMinInlineSize;
    button.style.inlineSize = this.prevInlineSize;
    this.restoreSiblings();
  }

  private restoreSiblings(): void {
    for (const { element, prevHidden } of this.hiddenElements)
      element.hidden = prevHidden;
    this.hiddenElements = [];
    for (const { node, prevValue } of this.hiddenTexts)
      node.nodeValue = prevValue;
    this.hiddenTexts = [];
  }

  private readonly blockClick = (event: MouseEvent): void => {
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  private readonly blockKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };
}
