import type { WarTreeGrid } from './war-tree-grid.js';
import type { TreeScaleProps } from './tree-scale-types.js';

/** State, lifecycle and anchoring of the scale controller. */
export abstract class TreeScaleBase {
  rendered = { first: 0, last: 0 };

  protected announced = '';

  virtualHeight = 0;

  blankFrames = 0;

  columnRange = { first: 0, last: 0 };

  protected warnedCap = false;

  protected lastClient = 0;

  protected lastFlat: string | undefined;

  protected typeBuffer = '';

  protected typeTimer: ReturnType<typeof setTimeout> | undefined;

  protected focusInside = false;

  focusKey: string | undefined;

  highlightId: string | undefined;

  protected highlightTimer: ReturnType<typeof setTimeout> | undefined;

  protected bulkToken = 0;

  fast = false;

  protected lastTop = 0;

  protected lastT = 0;

  protected idleTimer: ReturnType<typeof setTimeout> | undefined;

  protected lastAnchor: { id: string; offset: number } | null = null;

  protected lastCount = -1;

  protected pageFocusFrom: string | undefined;


  constructor(protected readonly grid: WarTreeGrid) {}


  protected get g(): WarTreeGrid & TreeScaleProps {
    return this.grid;
  }

  protected fire(name: string, detail: unknown): void {
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit(name, detail, { cancelable: false });
  }

  protected scroller(): HTMLElement | null | undefined {
    return this.grid.shadowRoot?.querySelector<HTMLElement>('.scroller');
  }

  dispose(): void {
    clearTimeout(this.typeTimer);
    clearTimeout(this.highlightTimer);
    clearTimeout(this.idleTimer);
  }


  // ------------------------------------------------------------ row window

  viewportHeight(): number {
    return this.scroller()?.clientHeight ?? 0;
  }

  note(first: number, last: number, total: number): void {
    this.rendered = { first, last };
    this.virtualHeight = total;
  }

  touchAnchor(): void {
    this.lastAnchor = this.anchorNow();
  }

  protected anchorNow(): { id: string; offset: number } | null {
    const rows = this.grid.getRows();
    if (!rows.length) return null;
    const h = this.grid.colsUi.heights(rows);
    const scroll = this.grid.scrollTop;
    const i = h.indexAt(scroll);
    return { id: rows[i]!.key, offset: h.offset(i) - scroll };
  }

  protected restoreAnchor(a: { id: string; offset: number } | null): void {
    if (!a) return;
    void this.grid.updateComplete.then(() => {
      const rows = this.grid.getRows();
      const i = rows.findIndex((r) => r.key === a.id);
      if (i < 0) return;
      this.grid.setScrollTop(
        Math.max(0, this.grid.colsUi.heights(rows).offset(i) - a.offset),
      );
    });
  }
}
