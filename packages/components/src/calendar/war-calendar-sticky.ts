/**
 * WarCalendar sticky regions (CALE-A01-F13, issue #241).
 *
 * Framework-free controller that pins the header, toolbar and column headers
 * of an auto-height calendar with native `position: sticky`. Sticky regions
 * are children of the calendar root (column headers: of the body), so the
 * browser never lets them extend beyond the calendar's bottom edge.
 * Call `attach()` after `calendar.mount()` and `refresh()` after region
 * content changes height.
 *
 * Resolved defaults (`WarCalendarSticky.defaults`):
 *
 * | option        | default                               | notes                                   |
 * | ------------- | ------------------------------------- | --------------------------------------- |
 * | stickyHeader  | false                                 | opt in to pinning                       |
 * | stickyTarget  | 'page'                                | 'body' | 'page' | Element           |
 * | stickyOffset  | 0                                     | number, CSS length or () => number      |
 * | stickyRegions | ['header','toolbar','columnHeaders']  | pinned in this order, offsets stack     |
 *
 * stickyTarget resolution: 'page' is the viewport scroller
 * (`document.scrollingElement`), 'body' is `document.body`, an Element is a
 * named ancestor scroller. A target that does not contain the calendar falls
 * back to 'page' with a warning. Native sticky always follows the nearest
 * scrolling ancestor, so any ancestor between the calendar and the target
 * with an overflow value other than `visible` is reported by
 * `detectBreakingAncestor()` and warned about on attach and `setOptions()`.
 *
 * Offset accumulation: each pinned region sits at
 * `stickyOffset + the heights of the regions pinned before it`. The target
 * scroller receives the same total as `scroll-padding-top`, so focused
 * elements scroll into view below the combined sticky height.
 * `stickyOffset` is re-evaluated on window resize and on `refresh()`.
 *
 * Column headers are the element `[data-region="column-headers"]` in the body.
 */

export type StickyRegion = 'header' | 'toolbar' | 'columnHeaders';
export type StickyTarget = 'body' | 'page' | Element;
export type StickyOffset = number | string | (() => number);

export interface StickyHost {
  getRegionElement(name: string): HTMLElement | null;
}

export interface WarCalendarStickyOptions {
  stickyHeader?: boolean;
  stickyTarget?: StickyTarget;
  stickyOffset?: StickyOffset;
  stickyRegions?: readonly StickyRegion[];
}

export interface ResolvedWarCalendarStickyOptions {
  readonly stickyHeader: boolean;
  readonly stickyTarget: StickyTarget;
  readonly stickyOffset: StickyOffset;
  readonly stickyRegions: readonly StickyRegion[];
}

interface ResolvedOffset {
  readonly px: number;
  readonly css: string | null;
}

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

const ORDER: readonly StickyRegion[] = ['header', 'toolbar', 'columnHeaders'];
const PROPS = ['position', 'top', 'z-index', 'background-color'] as const;
const LENGTH =
  /^[-+]?(?:\d+\.?\d*|\.\d+)(px|r?em|ex|ch|cm|mm|in|pt|pc|vh|vw|vmin|vmax|svh|lvh|dvh)$/i;

function isElement(value: unknown): value is Element {
  return (
    typeof value === 'object' && value !== null && (value as Node).nodeType === 1
  );
}

function resolveOffset(offset: StickyOffset): ResolvedOffset {
  if (typeof offset === 'function') {
    const result = offset();
    if (typeof result !== 'number' || !Number.isFinite(result)) {
      throw new TypeError('WarCalendarSticky: a stickyOffset function must return a finite number.');
    }
    return { px: result, css: null };
  }
  if (typeof offset === 'number') {
    if (!Number.isFinite(offset)) {
      throw new RangeError('WarCalendarSticky: stickyOffset must be a finite number.');
    }
    return { px: offset, css: null };
  }
  if (typeof offset === 'string') {
    const text = offset.trim();
    if (text === '0') return { px: 0, css: null };
    const match = LENGTH.exec(text);
    if (match) {
      return match[1]?.toLowerCase() === 'px'
        ? { px: parseFloat(text), css: null }
        : { px: 0, css: text };
    }
  }
  throw new RangeError(
    'WarCalendarSticky: stickyOffset must be a number, a CSS length or a function returning a number.',
  );
}

function topFor(offset: ResolvedOffset, accumulated: number): string {
  if (offset.css !== null) {
    return accumulated === 0 ? offset.css : `calc(${offset.css} + ${accumulated}px)`;
  }
  return `${offset.px + accumulated}px`;
}

function resolveStickyOptions(
  base: ResolvedWarCalendarStickyOptions,
  input: WarCalendarStickyOptions,
): ResolvedWarCalendarStickyOptions {
  const next: Mutable<ResolvedWarCalendarStickyOptions> = { ...base };
  if (input.stickyHeader !== undefined) next.stickyHeader = Boolean(input.stickyHeader);
  if (input.stickyTarget !== undefined) {
    const target = input.stickyTarget;
    if (target !== 'body' && target !== 'page' && !isElement(target)) {
      throw new TypeError(
        "WarCalendarSticky: stickyTarget must be 'body', 'page' or an Element.",
      );
    }
    next.stickyTarget = target;
  }
  if (input.stickyOffset !== undefined) {
    if (typeof input.stickyOffset !== 'function') resolveOffset(input.stickyOffset);
    next.stickyOffset = input.stickyOffset;
  }
  if (input.stickyRegions !== undefined) {
    for (const region of input.stickyRegions) {
      if (!ORDER.includes(region)) {
        throw new RangeError(`WarCalendarSticky: unknown sticky region "${String(region)}".`);
      }
    }
    next.stickyRegions = [...input.stickyRegions];
  }
  return next;
}

export class WarCalendarSticky {
  static readonly defaults: ResolvedWarCalendarStickyOptions = Object.freeze({
    stickyHeader: false,
    stickyTarget: 'page',
    stickyOffset: 0,
    stickyRegions: ['header', 'toolbar', 'columnHeaders'],
  } as ResolvedWarCalendarStickyOptions);

  private resolved: ResolvedWarCalendarStickyOptions;
  private readonly host: StickyHost;
  private attached = false;
  private view: Window | null = null;
  private combined = 0;
  private pinned: HTMLElement[] = [];
  private readonly saved = new Map<HTMLElement, Record<string, string>>();
  private padding: { element: HTMLElement; value: string } | undefined;
  private warned: Element | null = null;
  private readonly onResize = (): void => {
    try {
      this.apply(false);
    } catch (error) {
      console.error(error);
    }
  };

  constructor(host: StickyHost, options: WarCalendarStickyOptions = {}) {
    this.host = host;
    this.resolved = resolveStickyOptions(WarCalendarSticky.defaults, options);
  }

  get options(): ResolvedWarCalendarStickyOptions {
    return Object.freeze({ ...this.resolved });
  }

  /** Total height of the pinned regions, excluding stickyOffset. */
  get combinedHeight(): number {
    return this.combined;
  }

  attach(): boolean {
    if (this.attached) return true;
    const body = this.host.getRegionElement('body');
    if (!body) return false;
    this.attached = true;
    this.view = body.ownerDocument.defaultView;
    this.view?.addEventListener('resize', this.onResize);
    this.apply(true);
    return true;
  }

  detach(): void {
    this.view?.removeEventListener('resize', this.onResize);
    this.view = null;
    this.attached = false;
    this.release();
    this.combined = 0;
  }

  setOptions(options: WarCalendarStickyOptions): void {
    this.resolved = resolveStickyOptions(this.resolved, options);
    if (this.attached) this.apply(true);
  }

  /** Re-measures regions and re-evaluates stickyOffset. */
  refresh(): void {
    if (this.attached) this.apply(false);
  }

  /** The first ancestor whose overflow breaks sticky positioning, if any. */
  detectBreakingAncestor(): Element | null {
    const body = this.host.getRegionElement('body');
    const win = body?.ownerDocument.defaultView;
    if (!body || !win) return null;
    const doc = body.ownerDocument;
    const scroller = this.scroller(body);
    const isPage =
      scroller === doc.body ||
      scroller === doc.documentElement ||
      scroller === doc.scrollingElement;
    const last = this.pinned[this.pinned.length - 1];
    let node: Element | null = last?.parentElement ?? body.parentElement;
    while (
      node &&
      node !== scroller &&
      !(isPage && (node === doc.body || node === doc.documentElement))
    ) {
      const style = win.getComputedStyle(node);
      const blocks = [style.overflow, style.overflowX, style.overflowY].some(
        (value) => !!value && value.split(/\s+/).some((token) => token !== 'visible'),
      );
      if (blocks) return node;
      node = node.parentElement;
    }
    return null;
  }

  private scroller(body: HTMLElement): HTMLElement {
    const doc = body.ownerDocument;
    const target = this.resolved.stickyTarget;
    if (target === 'body') return doc.body;
    if (target !== 'page' && target.contains(body)) return target as HTMLElement;
    return (doc.scrollingElement ?? doc.documentElement) as HTMLElement;
  }

  private regionElement(region: StickyRegion, body: HTMLElement): HTMLElement | null {
    if (region === 'columnHeaders') {
      return body.querySelector<HTMLElement>('[data-region="column-headers"]');
    }
    return this.host.getRegionElement(region);
  }

  private apply(audit: boolean): void {
    this.release();
    const body = this.host.getRegionElement('body');
    if (!this.attached || !body || !this.resolved.stickyHeader) {
      this.combined = 0;
      return;
    }
    const offset = resolveOffset(this.resolved.stickyOffset);
    const scroller = this.scroller(body);
    let accumulated = 0;
    let layer = ORDER.length + 1;
    for (const region of ORDER) {
      if (!this.resolved.stickyRegions.includes(region)) continue;
      const element = this.regionElement(region, body);
      if (!element) continue;
      this.saved.set(
        element,
        Object.fromEntries(PROPS.map((prop) => [prop, element.style.getPropertyValue(prop)])),
      );
      element.style.setProperty('position', 'sticky');
      element.style.setProperty('top', topFor(offset, accumulated));
      element.style.setProperty('z-index', String(layer));
      element.style.setProperty('background-color', 'var(--war-color-surface, Canvas)');
      layer -= 1;
      this.pinned.push(element);
      accumulated += element.offsetHeight;
    }
    this.combined = accumulated;
    if (this.pinned.length > 0) {
      this.padding = {
        element: scroller,
        value: scroller.style.getPropertyValue('scroll-padding-top'),
      };
      scroller.style.setProperty('scroll-padding-top', topFor(offset, accumulated));
    }
    if (audit) this.audit(body);
  }

  private audit(body: HTMLElement): void {
    const target = this.resolved.stickyTarget;
    if (isElement(target) && !target.contains(body)) {
      console.warn(
        'WarCalendarSticky: stickyTarget does not contain the calendar; falling back to the page.',
      );
    }
    const broken = this.detectBreakingAncestor();
    if (broken && broken !== this.warned) {
      console.warn(
        `WarCalendarSticky: sticky positioning is blocked by <${broken.tagName.toLowerCase()}> with a non-visible overflow value.`,
        broken,
      );
    }
    this.warned = broken;
  }

  private release(): void {
    for (const [element, values] of this.saved) {
      for (const prop of PROPS) {
        const value = values[prop];
        if (value) element.style.setProperty(prop, value);
        else element.style.removeProperty(prop);
      }
    }
    this.saved.clear();
    this.pinned = [];
    if (this.padding) {
      const { element, value } = this.padding;
      if (value) element.style.setProperty('scroll-padding-top', value);
      else element.style.removeProperty('scroll-padding-top');
      this.padding = undefined;
    }
  }
}