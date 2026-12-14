export type GridSizingMode = 'fixed' | 'auto' | 'fill';

/** Coalesces container resizes to one layout per frame and resolves the body height by sizing mode. */
export class GridContainerLayout {
  layouts = 0;
  private dirty = false;
  private size = { width: 0, height: 0 };
  private visible = true;
  constructor(
    private readonly mode: GridSizingMode = 'fill',
    private readonly maxAutoHeight = 600,
    private readonly onViewportResize: (s: {
      width: number;
      height: number;
    }) => void = () => undefined,
  ) {}
  /** ResizeObserver callback: only marks dirty. */
  resized(width: number, height: number): void {
    this.size = { width, height };
    this.dirty = true;
  }
  setVisible(v: boolean): void {
    if (v && !this.visible) this.dirty = true;
    this.visible = v;
  }
  /** Frame tick: at most one layout, none while hidden (re-laid out on first visibility). */
  frame(): boolean {
    if (!this.dirty || !this.visible) return false;
    this.dirty = false;
    this.layouts++;
    this.onViewportResize(this.size);
    return true;
  }
  /** Needed only for non-observable changes such as font loading or CSS variable edits. */
  refreshLayout(): void {
    this.dirty = true;
  }
  bodyHeight(contentHeight: number): { height: number; innerScroll: boolean } {
    if (this.mode === 'auto') {
      const h = Math.min(contentHeight, this.maxAutoHeight);
      return { height: h, innerScroll: contentHeight > this.maxAutoHeight };
    }
    return {
      height: this.size.height,
      innerScroll: contentHeight > this.size.height,
    };
  }
}
