/** Private getters of WarVirtualScroller. */
export interface VirtualScrollerHostGetters {
  readonly paged: boolean;
  readonly pageBase: number;
  readonly vertical: boolean;
  readonly viewportSize: number;
  readonly padStart: number;
  readonly padEnd: number;
  readonly viewportEl: HTMLElement | null;
  readonly list: unknown[] | null;
  readonly grouped: boolean;
  readonly view: Window & typeof globalThis;
}
