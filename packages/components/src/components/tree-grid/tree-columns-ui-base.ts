import { TreeColumns } from './tree-columns.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import { devWarn } from '../../base/dev-warn.js';

/** State, lifecycle and layout scheduling of the columns UI. */
export abstract class TreeColumnsUiBase {
  readonly cols: TreeColumns;

  chooserOpen = false;

  chooserQuery = '';

  dropTarget: string | undefined;

  scrolledX = false;

  protected lastDefs: unknown;

  protected measured = 0;

  protected frame: ReturnType<typeof setTimeout> | undefined;

  protected observer: ResizeObserver | undefined;

  protected sized = false;

  protected heightCache = new Map<string, number>();

  protected measuredHeights = new Map<string, number>();

  protected gesture:
    | {
        kind: 'resize' | 'reorder';
        id: string;
        startX: number;
        start: number;
        moved: boolean;
      }
    | undefined;

  protected layoutPasses = 0;


  constructor(protected readonly grid: WarTreeGrid) {
    Object.assign(grid, {
      resizable: true,
      reorderable: true,
      resizeMode: 'expand',
      defaultColumnWidth: 160,
      layoutWidth: 800,
      autoSizeStrategy: 'all',
      autoSizeSampleSize: 200,
      includeHeaderInAutoSize: true,
      footerAggregateScope: 'all',
      rowHeightMode: 'fixed',
      pinnedShadow: true,
      stateVersion: 1,
      locale: 'en',
      columnTypes: {},
    });
    this.cols = new TreeColumns({
      warn: (m) => devWarn('war-tree-grid', m, true),
      emit: (name, detail) => this.fire(name, detail),
      changed: () => grid.requestUpdate(),
    });
  }


  fire(name: string, detail: unknown): void {
    this.grid.dispatchEvent(
      new CustomEvent(`war-${name}`, { detail, bubbles: true, composed: true }),
    );
  }


  connected(): void {
    if (typeof ResizeObserver === 'function' && !this.observer) {
      this.observer = new ResizeObserver(() => this.schedule());
      const scroller = this.grid.shadowRoot?.querySelector('.scroller');
      if (scroller) this.observer.observe(scroller);
    }
  }

  /** Observes the scroller once it exists. */
  firstRender(): void {
    this.connected();
    const scroller = this.grid.shadowRoot?.querySelector('.scroller');
    if (scroller && this.observer) this.observer.observe(scroller);
  }

  dispose(): void {
    this.observer?.disconnect();
    this.observer = undefined;
    clearTimeout(this.frame);
    this.cols.dispose();
  }


  /** One layout pass per animation frame, however many resizes arrive. */
  protected schedule(): void {
    if (this.frame !== undefined) return;
    const run = () => {
      this.frame = undefined;
      this.layoutPasses++;
      const scroller =
        this.grid.shadowRoot?.querySelector<HTMLElement>('.scroller');
      this.measured = scroller?.clientWidth ?? 0;
      this.cols.applyResponsive(this.width());
      this.grid.requestUpdate();
    };
    this.frame =
      typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame(run)
        : setTimeout(run, 16);
  }

  get passes(): number {
    return this.layoutPasses;
  }


  width(): number {
    return this.measured || (this.grid.layoutWidth ?? 800);
  }

  layout() {
    return this.cols.layout(this.width());
  }

  get rtl(): boolean {
    return (
      this.grid.layoutDirection === 'rtl' ||
      (this.grid.layoutDirection === undefined &&
        typeof getComputedStyle === 'function' &&
        getComputedStyle(this.grid).direction === 'rtl')
    );
  }
}
