/**
 * WarCalendar sizing modes (CALE-A01-F04..F06, issue #241).
 *
 * `WarSizedCalendar` extends the framework-free `WarCalendar` shell with the
 * `sizing` option. It uses only the public shell API (`mount`, `unmount`,
 * `setOptions`, `flush`, `getRegionElement`, `on`), so the shell is unchanged.
 * Without a `sizing` option nothing is applied and the shell behaves as before.
 *
 * | option    | values                            | notes                                          |
 * | --------- | --------------------------------- | ---------------------------------------------- |
 * | sizing    | 'fixed' \| 'auto' \| 'fill'       | undefined leaves the shell untouched           |
 * | width     | number (px) or CSS length string  | fixed mode; invalid values are rejected        |
 * | height    | number (px) or CSS length string  | fixed mode; invalid values are rejected        |
 * | maxHeight | number, CSS length string or null | auto mode; caps the height, body then scrolls  |
 *
 * Events (via `on()`):
 * - `resize` `{ width, height }`: fixed mode, once per `setOptions()` call that
 *   changes width or height; fill mode, at most once per animation frame when
 *   the measured root box changes.
 * - `contentHeight` `{ height }`: auto mode, after a content-driven height change.
 *
 * Fixed: the root gets the configured size and never scrolls. Header, toolbar
 * and footer keep their natural height and the body takes the rest and scrolls.
 * Auto: the root grows with its content. With `maxHeight` the root is capped
 * and the body scrolls. Fill: the root is 100% of the parent content box; a
 * ResizeObserver on the parent is coalesced to one pass per animation frame.
 * Web-font reflow is picked up by the same ResizeObserver.
 *
 * Fill mode with a parent of `height: auto` is a circular dependency (the
 * parent would size itself from the calendar, which sizes itself from the
 * parent). Give the parent a definite height, or make it a flex or grid item.
 */
import {
  WarCalendar,
  type RegionName,
  type WarCalendarEventMap,
  type WarCalendarOptions,
} from './war-calendar.js';

export type SizingMode = 'fixed' | 'auto' | 'fill';
export type SizeValue = number | string;

export interface WarSizedCalendarOptions extends WarCalendarOptions {
  sizing?: SizingMode;
  width?: SizeValue;
  height?: SizeValue;
  maxHeight?: SizeValue | null;
}

export interface WarSizedCalendarEventMap extends WarCalendarEventMap {
  resize: { width: number; height: number };
  contentHeight: { height: number };
}

interface SizingInput {
  sizing?: SizingMode;
  width?: SizeValue;
  height?: SizeValue;
  maxHeight?: SizeValue | null;
}

interface Box {
  readonly width: number;
  readonly height: number;
}

const SIZING_KEYS: readonly string[] = ['sizing', 'width', 'height', 'maxHeight'];
const CHROME: readonly RegionName[] = ['header', 'toolbar', 'footer'];

const LENGTH =
  /^(\d+(?:\.\d+)?|\.\d+)(px|rem|em|%|vh|vw|vmin|vmax|svh|svw|dvh|dvw|lvh|lvw|ch|ex|cm|mm|q|in|pt|pc)$/i;

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Numbers are px (finite, >= 0). Strings need a valid CSS length unit.
 * Returns the CSS length, or null when the value is rejected.
 */
export function parseLength(value: unknown): string | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value >= 0 ? `${value}px` : null;
  }
  if (typeof value === 'string') {
    const text = value.trim();
    return LENGTH.test(text) ? text : null;
  }
  return null;
}

function withoutSizing(options: WarSizedCalendarOptions): WarCalendarOptions {
  const rest: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(options)) {
    if (!SIZING_KEYS.includes(key)) rest[key] = value;
  }
  return rest as WarCalendarOptions;
}

function onlySizing(options: WarSizedCalendarOptions): SizingInput {
  return {
    sizing: options.sizing,
    width: options.width,
    height: options.height,
    maxHeight: options.maxHeight,
  };
}

function measure(element: HTMLElement): Box {
  const rect = element.getBoundingClientRect();
  return { width: rect.width, height: rect.height };
}

/** Content-box size of an element (client size minus padding). */
function contentBox(element: HTMLElement): Box {
  const style = element.ownerDocument.defaultView?.getComputedStyle(element);
  const px = (value: string | undefined) => Number.parseFloat(value ?? '') || 0;
  return {
    width: Math.max(
      0,
      element.clientWidth - px(style?.paddingLeft) - px(style?.paddingRight),
    ),
    height: Math.max(
      0,
      element.clientHeight - px(style?.paddingTop) - px(style?.paddingBottom),
    ),
  };
}

export class WarSizedCalendar extends WarCalendar {
  private mode: SizingMode | undefined;
  private widthValue: string | null = null;
  private heightValue: string | null = null;
  private maxHeightValue: string | null = null;
  private observer: ResizeObserver | undefined;
  private pending: { cancel(): void } | undefined;
  private lastBox: Box | undefined;
  private lastContent: number | undefined;
  private tabbable: HTMLElement | undefined;
  private chromeWarned = false;
  private readonly sizeListeners = {
    resize: new Set<(detail: unknown) => void>(),
    contentHeight: new Set<(detail: unknown) => void>(),
  };

  constructor(
    el: HTMLElement | string | null | undefined,
    options: WarSizedCalendarOptions = {},
  ) {
    super(el, withoutSizing(options));
    this.configure(onlySizing(options));
  }

  override mount(): void {
    if (this.mounted) {
      super.mount();
      return;
    }
    if (
      this.mode === 'fill' &&
      WarCalendar.development &&
      contentBox(this.el).height <= 0
    ) {
      console.warn(
        'WarCalendar: the parent has zero height at mount time. Sizing "fill" needs a parent with a definite height; a parent with height:auto is a circular dependency.',
      );
    }
    super.mount();
    this.apply();
    this.observe();
    this.baseline();
  }

  override unmount(): void {
    this.disconnect();
    this.tabbable = undefined;
    this.lastBox = undefined;
    this.lastContent = undefined;
    this.chromeWarned = false;
    super.unmount();
  }

  override setOptions(options: WarSizedCalendarOptions): void {
    const rest = withoutSizing(options);
    if (Object.keys(rest).length > 0) super.setOptions(rest);
    const result = this.configure(onlySizing(options));
    if (!this.mounted) return;
    if (!result.mode && !result.size && !result.layout) return;
    this.apply();
    if (result.mode) {
      this.observe();
      this.baseline();
    }
    if (this.mode === 'fixed' && result.size) this.fireResize();
  }

  override flush(): void {
    super.flush();
    this.apply();
  }

  /** Re-measures now, without waiting for the next animation frame. */
  updateSize(): void {
    this.cancelPending();
    this.run();
  }

  override on<K extends keyof WarSizedCalendarEventMap>(
    type: K,
    listener: (detail: WarSizedCalendarEventMap[K]) => void,
  ): () => void {
    if (type === 'resize' || type === 'contentHeight') {
      const set = this.sizeListeners[type];
      const entry = listener as (detail: unknown) => void;
      set.add(entry);
      return () => {
        set.delete(entry);
      };
    }
    return super.on(
      type as keyof WarCalendarEventMap,
      listener as unknown as (
        detail: WarCalendarEventMap[keyof WarCalendarEventMap],
      ) => void,
    );
  }

  private fire<K extends 'resize' | 'contentHeight'>(
    type: K,
    detail: WarSizedCalendarEventMap[K],
  ): void {
    for (const listener of [...this.sizeListeners[type]]) {
      try {
        listener(detail);
      } catch (error) {
        console.error(error);
      }
    }
  }

  private configure(input: SizingInput): {
    mode: boolean;
    size: boolean;
    layout: boolean;
  } {
    const result = { mode: false, size: false, layout: false };
    if (input.sizing !== undefined) {
      if (
        input.sizing !== 'fixed' &&
        input.sizing !== 'auto' &&
        input.sizing !== 'fill'
      ) {
        throw new RangeError(
          "WarCalendar: sizing must be 'fixed', 'auto' or 'fill'.",
        );
      }
      if (input.sizing !== this.mode) {
        this.mode = input.sizing;
        result.mode = true;
      }
    }
    const take = (
      name: 'width' | 'height' | 'maxHeight',
      value: SizeValue,
    ): string | undefined => {
      const parsed = parseLength(value);
      if (parsed === null) {
        if (WarCalendar.development) {
          console.warn(
            `WarCalendar: ${name} must be a non-negative number or a CSS length such as "40rem"; received ${String(value)}. The previous value is kept.`,
          );
        }
        return undefined;
      }
      return parsed;
    };
    if (input.width !== undefined) {
      const value = take('width', input.width);
      if (value !== undefined && value !== this.widthValue) {
        this.widthValue = value;
        result.size = true;
      }
    }
    if (input.height !== undefined) {
      const value = take('height', input.height);
      if (value !== undefined && value !== this.heightValue) {
        this.heightValue = value;
        result.size = true;
      }
    }
    if (input.maxHeight === null) {
      if (this.maxHeightValue !== null) {
        this.maxHeightValue = null;
        result.layout = true;
      }
    } else if (input.maxHeight !== undefined) {
      const value = take('maxHeight', input.maxHeight);
      if (value !== undefined && value !== this.maxHeightValue) {
        this.maxHeightValue = value;
        result.layout = true;
      }
    }
    return result;
  }

  private rootElement(): HTMLElement | null {
    return this.getRegionElement('body')?.parentElement ?? null;
  }

  private apply(): void {
    const root = this.rootElement();
    const mode = this.mode;
    if (!root || !mode) return;
    const cap = mode === 'auto' ? (this.maxHeightValue ?? '') : '';
    const capped = cap !== '';
    const style = root.style;
    style.inlineSize =
      mode === 'fill' ? '100%' : mode === 'fixed' ? (this.widthValue ?? '') : '';
    style.blockSize =
      mode === 'auto'
        ? 'auto'
        : mode === 'fill'
          ? '100%'
          : (this.heightValue ?? '100%');
    style.maxBlockSize = cap;
    style.minInlineSize = mode === 'auto' ? '' : '0';
    style.minBlockSize = mode === 'auto' ? '' : '0';
    style.flex =
      mode === 'fixed' ? 'none' : mode === 'fill' ? '1 1 auto' : '0 0 auto';
    style.overflow = mode === 'auto' && !capped ? 'visible' : 'hidden';

    for (const name of CHROME) {
      const region = this.getRegionElement(name);
      if (region) region.style.flex = '0 0 auto';
    }
    const body = this.getRegionElement('body');
    if (body) {
      const scrolls = mode !== 'auto' || capped;
      body.style.flex = scrolls ? (mode === 'auto' ? '1 1 auto' : '1 1 0%') : '0 0 auto';
      body.style.minBlockSize = scrolls ? '0' : '';
      body.style.overflow = scrolls ? 'auto' : 'visible';
      this.syncBodyFocus(body);
    }
    this.checkChrome(root);
  }

  /** The scrollable body is a tab stop only when it has no focusable children. */
  private syncBodyFocus(body: HTMLElement): void {
    if (this.tabbable && this.tabbable !== body) this.tabbable = undefined;
    const needs =
      body.scrollHeight > body.clientHeight && body.querySelector(FOCUSABLE) === null;
    if (needs) {
      if (!body.hasAttribute('tabindex')) {
        body.tabIndex = 0;
        this.tabbable = body;
      }
    } else if (this.tabbable === body && body.getAttribute('tabindex') === '0') {
      body.removeAttribute('tabindex');
      this.tabbable = undefined;
    }
  }

  private checkChrome(root: HTMLElement): void {
    if (this.mode !== 'fixed' || !WarCalendar.development) return;
    let chrome = 0;
    for (const name of CHROME) {
      const region = this.getRegionElement(name);
      if (region) chrome += region.getBoundingClientRect().height;
    }
    const total = root.getBoundingClientRect().height;
    const short = chrome > total + 0.5;
    if (short && !this.chromeWarned) {
      console.warn(
        `WarCalendar: the fixed height (${total}px) is smaller than the combined header, toolbar and footer height (${chrome}px); the body collapses to 0.`,
      );
    }
    this.chromeWarned = short;
  }

  private observe(): void {
    this.disconnect();
    const root = this.rootElement();
    if (!root || !this.mode || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => this.queue());
    observer.observe(root);
    if (this.mode === 'fill') observer.observe(this.el);
    this.observer = observer;
  }

  private disconnect(): void {
    this.observer?.disconnect();
    this.observer = undefined;
    this.cancelPending();
  }

  private cancelPending(): void {
    this.pending?.cancel();
    this.pending = undefined;
  }

  /** At most one measuring pass per animation frame. */
  private queue(): void {
    if (this.pending) return;
    const g = globalThis;
    const task = () => {
      this.pending = undefined;
      this.run();
    };
    if (typeof g.requestAnimationFrame === 'function') {
      const id = g.requestAnimationFrame(task);
      this.pending = { cancel: () => g.cancelAnimationFrame(id) };
    } else {
      const id = setTimeout(task, 0);
      this.pending = { cancel: () => clearTimeout(id) };
    }
  }

  private baseline(): void {
    const root = this.rootElement();
    if (!root || !this.mode) return;
    const box = measure(root);
    this.lastBox = box;
    this.lastContent = box.height;
  }

  private fireResize(): void {
    const root = this.rootElement();
    if (!root) return;
    const box = measure(root);
    this.lastBox = box;
    this.fire('resize', { width: box.width, height: box.height });
  }

  private run(): void {
    const root = this.rootElement();
    if (!root || !this.mode) return;
    const body = this.getRegionElement('body');
    if (body) this.syncBodyFocus(body);
    this.checkChrome(root);
    const box = measure(root);
    const moved =
      !this.lastBox ||
      box.width !== this.lastBox.width ||
      box.height !== this.lastBox.height;
    if (
      this.mode === 'auto' &&
      this.lastContent !== undefined &&
      box.height !== this.lastContent
    ) {
      this.fire('contentHeight', { height: box.height });
    }
    this.lastContent = box.height;
    this.lastBox = box;
    if (this.mode === 'fill' && moved) {
      this.fire('resize', { width: box.width, height: box.height });
    }
  }
}