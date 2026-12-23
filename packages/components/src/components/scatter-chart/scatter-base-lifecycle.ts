import type { SVGTemplateResult } from 'lit';
import '@warlockcode/warui-themes';
import { WarChartElement, type ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartItemDetail, WarChartMark, WarChartTableData } from '../chart-kit/chart-types.js';
import { type WarScatterScale, type XY } from './scatter-math.js';
import type { ChartExportFeature } from '../chart-kit/chart-features.js';
import type { WarScatterView, WarScatterStats, Frame } from './scatter-types.js';
import './scatter-constants.js';
import { getScatterChartHost } from './scatter-host.js';
import { skippedCount, coordinate, buildMarks, legendKey, legendEntries, formatX, compareValue, describe, tooltipContent, getTableData, movePoint, undo, addPoints, removePoint } from './scatter-data.js';
import { stats, getFit, getOutliers, zoom, resetView, setView, domain, ticks, at, selectWithin, selectRange } from './scatter-analytics.js';
import { axes, overlays } from './scatter-axes.js';
import { renderScatterPlot } from './scatter-draw.js';
import type * as Gestures from './features/zoomable.js';
import { importFeature, keys, styleReport, updated } from './scatter-interaction.js';

/** Campos privados, ciclo de vida de Lit, eventos de puntero/teclado y delegadores de `WarScatterChart`. */
export class ScatterBaseLifecycle extends WarChartElement {
  /** Every n-th point is drawn: 1 means all points in view. */
  detailStep = 1;

  private frameBox!: Frame;

  private skipped = 0;

  private reported = 0;

  private categories: string[] = [];

  private edits: { key: string; x: number; y: number }[] = [];

  private moved = new Map<string, XY>();

  private gesture: {
    start: XY;
    key?: string;
    view?: WarScatterView;
    dragged: boolean;
  } | null = null;

  /** SCAT-A11-F06: keep browser export utilities outside the basic view. */
  protected override importFeature(): Promise<ChartExportFeature> { return importFeature(); }

  /** Number of records without usable coordinates. */
  get skippedCount(): number { return skippedCount(getScatterChartHost(this)); }

  private coordinate(value: unknown, type: WarScatterScale): number | null { return coordinate(getScatterChartHost(this), value, type); }

  protected override buildMarks(records: unknown[]): WarChartMark[] { return buildMarks(getScatterChartHost(this), records); }

  protected override legendKey(mark: WarChartMark): string { return legendKey(getScatterChartHost(this), mark); }

  protected override legendEntries() { return legendEntries(getScatterChartHost(this)); }

  /** A horizontal value in the axis format. */
  formatX(x: number): string { return formatX(getScatterChartHost(this), x); }

  protected override compareValue(mark: WarChartMark): number | undefined { return compareValue(getScatterChartHost(this), mark); }

  protected override describe(mark: WarChartMark): string { return describe(getScatterChartHost(this), mark); }

  protected override tooltipContent(mark: WarChartMark): unknown { return tooltipContent(getScatterChartHost(this), mark); }

  protected override detail(mark: WarChartMark): WarChartItemDetail & {
    x: number;
    y: number;
    size?: number;
  } {
    return {
      ...super.detail(mark),
      x: mark.x!,
      y: mark.y!,
      size: mark.size,
    };
  }

  override getTableData(): WarChartTableData { return getTableData(getScatterChartHost(this)); }

  /** Statistics of the shown points, or of the given keys. */
  stats(keys?: readonly string[]): WarScatterStats { return stats(getScatterChartHost(this), keys); }

  /** The linear or chosen fit of the shown points. */
  getFit() { return getFit(getScatterChartHost(this)); }

  /** Keys of the points beyond `outliers` deviations from the linear fit. */
  getOutliers(deviations = getScatterChartHost(this).outliers || 2): string[] { return getOutliers(getScatterChartHost(this), deviations); }

  /** Zooms by a factor around the centre; above 1 zooms in. */
  zoom(factor: number, at?: XY): void { zoom(getScatterChartHost(this), factor, at); }

  resetView(): void { resetView(getScatterChartHost(this)); }

  private setView(view: WarScatterView | undefined): void { setView(getScatterChartHost(this), view); }

  /** Moves a point, remembering the old position for `undo()`. */
  movePoint(key: string, x: number, y: number): void { movePoint(getScatterChartHost(this), key, x, y); }

  undo(): void { undo(getScatterChartHost(this)); }

  addPoints(...records: unknown[]): void { addPoints(getScatterChartHost(this), ...records); }

  removePoint(key: string): void { removePoint(getScatterChartHost(this), key); }

  private domain(values: number[], own: XY | undefined, view: XY | undefined, type: WarScatterScale,): XY { return domain(getScatterChartHost(this), values, own, view, type); }

  private ticks(type: WarScatterScale, [low, high]: XY, count: number,): number[] { return ticks(getScatterChartHost(this), type, [low, high], count); }

  private axes(f: Frame, box: ChartBox, y2: Frame['y'] | null, y2Domain: XY,): SVGTemplateResult[] { return axes(getScatterChartHost(this), f, box, y2, y2Domain); }

  private overlays(marks: WarChartMark[], f: Frame): SVGTemplateResult[] { return overlays(getScatterChartHost(this), marks, f); }

  protected override draw(marks: WarChartMark[], box: ChartBox,): SVGTemplateResult[] { return renderScatterPlot(getScatterChartHost(this), marks, box); }

  private at(event: MouseEvent): XY { return at(getScatterChartHost(this), event); }

  /** Selects the points inside a polygon given in drawing pixels. */
  selectWithin(polygon: XY[], add = false): void { selectWithin(getScatterChartHost(this), polygon, add); }

  /** Selects the points whose data coordinates fall in a box. */
  selectRange(x: XY, y: XY): void { selectRange(getScatterChartHost(this), x, y); }

  /** Passes the press to the gestures. */
  private readonly handleDown = (event: PointerEvent) =>
    this.feature<typeof Gestures>('zoomable')?.handleDown(getScatterChartHost(this), event);

  /** Passes the pointer move to the gestures. */
  private readonly handleMove = (event: PointerEvent) =>
    this.feature<typeof Gestures>('zoomable')?.handleMove(getScatterChartHost(this), event);

  /** Passes the release to the gestures. */
  private readonly handleRelease = (event: PointerEvent) =>
    this.feature<typeof Gestures>('zoomable')?.handleRelease(getScatterChartHost(this), event);

  /** Passes the click after a drag to the gestures. */
  private readonly handleSwallow = (event: Event) =>
    this.feature<typeof Gestures>('zoomable')?.handleSwallow(getScatterChartHost(this), event);

  /** Passes the wheel to the gestures. */
  private readonly handleWheel = (event: WheelEvent) =>
    this.feature<typeof Gestures>('zoomable')?.handleWheel(getScatterChartHost(this), event);

  private readonly keys = (event: KeyboardEvent) => keys(getScatterChartHost(this), event);

  override connectedCallback(): void {
    super.connectedCallback();
    const root = this.renderRoot as ShadowRoot;
    const listeners = [
      ['pointerdown', this.handleDown],
      ['pointermove', this.handleMove],
      ['pointerup', this.handleRelease],
      ['click', this.handleSwallow],
      ['wheel', this.handleWheel],
      ['keydown', this.keys],
    ] as const;
    for (const [name, run] of listeners)
      root.addEventListener(name, run as EventListener, true);
    this.disposables.add(() => {
      for (const [name, run] of listeners)
        root.removeEventListener(name, run as EventListener, true);
    });
  }

  /** The tokens of the theme in use as CSS custom properties, with contrast data. */
  override async exportTokens(scope = ':root'): Promise<string> {
    // The theme in use is the one at the call, not the one after the import.
    const { theme, ownerDocument } = getScatterChartHost(this);
    const isDark = ownerDocument.defaultView?.matchMedia?.('(prefers-color-scheme: dark)').matches;
    const name = theme === 'auto' || !theme ? (isDark ? 'dark' : 'light') : theme;
    return (await import('./token-export.js')).handleExportTokens(name, scope);
  }

  /** What a strict content policy cares about: style elements and attributes. */
  styleReport(): { styleElements: number; adoptedSheets: number; styleAttributes: number; nonce: string; } { return styleReport(getScatterChartHost(this)); }

  protected override updated(): void { updated(getScatterChartHost(this)); }
}
