/**
 * WarCalendar fixed sizing mode (CALE-A01-F04, issue #241).
 *
 * Framework-free controller that gives a mounted `WarCalendar` an explicit
 * width and height. It only uses the public `WarCalendar` API (`el`,
 * `getRegionElement`), so `war-calendar.ts` stays unchanged.
 *
 * | option | default  | notes                                                    |
 * | ------ | -------- | -------------------------------------------------------- |
 * | width  | required | number = px, string = CSS length (px, rem, em, %, vw ...) |
 * | height | required | number = px, string = CSS length                         |
 *
 * The host element (`calendar.el`) becomes the fixed box and never scrolls.
 * Header, toolbar and footer keep their natural height; the body absorbs the
 * remaining space (minimum 0) and scrolls internally. Call `setSize()` after
 * `mount()` (or call `apply()`) so the body region is styled.
 */
import type { WarCalendar } from './war-calendar.js';

export type CssLength = number | string;

export interface FixedSizeOptions {
  width: CssLength;
  height: CssLength;
}

export interface ResizeDetail {
  readonly width: string;
  readonly height: string;
}

const LENGTH =
  /^(?:\d+|\d*\.\d+)(?:px|rem|em|%|vh|vw|vmin|vmax|ch|cm|mm|in|pt|pc)$/;

/** Converts a number (px) or CSS length string to a validated CSS length. */
export function toCssLength(value: unknown, name: string): string {
  if (typeof value === 'number') {
    if (Number.isFinite(value) && value >= 0) return `${value}px`;
  } else if (typeof value === 'string') {
    const trimmed = value.trim();
    if (LENGTH.test(trimmed)) return trimmed;
  }
  throw new RangeError(
    `WarCalendarFixedSizing: ${name} must be a non-negative number (px) or a CSS length string, received ${String(value)}.`,
  );
}

export class WarCalendarFixedSizing {
  /** Enables development-mode warnings. */
  static development = false;

  private width: string;
  private height: string;
  private readonly listeners = new Set<(detail: ResizeDetail) => void>();

  constructor(
    private readonly calendar: WarCalendar,
    size: FixedSizeOptions,
  ) {
    this.width = toCssLength(size.width, 'width');
    this.height = toCssLength(size.height, 'height');
    this.apply();
  }

  get size(): ResizeDetail {
    return { width: this.width, height: this.height };
  }

  /** Changes the size. Emits one `resize` event per call that changes it. */
  setSize(size: Partial<FixedSizeOptions>): void {
    const width =
      size.width === undefined ? this.width : toCssLength(size.width, 'width');
    const height =
      size.height === undefined
        ? this.height
        : toCssLength(size.height, 'height');
    const changed = width !== this.width || height !== this.height;
    this.width = width;
    this.height = height;
    this.apply();
    if (changed) this.emit();
  }

  /** Applies the current size to the host and body (idempotent). */
  apply(): void {
    const el = this.calendar.el;
    el.style.boxSizing = 'border-box';
    el.style.inlineSize = this.width;
    el.style.blockSize = this.height;
    el.style.overflow = 'hidden';
    const body = this.calendar.getRegionElement('body');
    if (body) {
      body.style.flex = '1 1 auto';
      body.style.minBlockSize = '0';
      body.style.overflow = 'auto';
    }
    this.warnIfPercentHeightIsIndefinite();
  }

  on(type: 'resize', listener: (detail: ResizeDetail) => void): () => void {
    if (type !== 'resize') throw new TypeError(`Unknown event "${type}".`);
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** Removes the inline sizing from the host and body and drops listeners. */
  destroy(): void {
    const el = this.calendar.el;
    for (const property of ['box-sizing', 'inline-size', 'block-size', 'overflow'])
      el.style.removeProperty(property);
    const body = this.calendar.getRegionElement('body');
    if (body) {
      for (const property of ['flex', 'min-block-size', 'overflow'])
        body.style.removeProperty(property);
    }
    this.listeners.clear();
  }

  private emit(): void {
    const detail = this.size;
    for (const listener of [...this.listeners]) {
      try {
        listener(detail);
      } catch (error) {
        console.error(error);
      }
    }
  }

  private warnIfPercentHeightIsIndefinite(): void {
    if (!WarCalendarFixedSizing.development || !this.height.endsWith('%')) return;
    const parent = this.calendar.el.parentElement;
    const parentHeight = parent
      ? parent.ownerDocument.defaultView?.getComputedStyle(parent).height
      : undefined;
    if (!parent || !parentHeight || parentHeight === 'auto') {
      console.warn(
        `WarCalendarFixedSizing: height "${this.height}" needs a parent with a definite height; the calendar may collapse.`,
      );
    }
  }
}