import { isAwaitingChunk, getSteadyPicture } from '../chart-kit/chart-pending.js';
import { html, nothing, type PropertyValues, type SVGTemplateResult } from 'lit';
import { WarChartElement, type ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import type { WarHeatmapGrid, WarHeatmapMerge } from './heatmap-data.js';
import type { CrunchJob } from './heatmap-crunch.js';
import type { TileManager } from './heatmap-tiles.js';
import { getHeatmapHost } from './heatmap-host.js';
import { parseGrid, arrange, createGridMarks, category } from './heatmap-grid.js';
import './heatmap-selection.js';
import { paintCanvas } from './heatmap-tiles-runner.js';
import { draw, renderScale } from './heatmap-render.js';

/** Campos internos, ciclo de vida de Lit, lectura/marcas y renderizado de `WarHeatmap`. */
export class HeatmapBaseLifecycle extends WarChartElement {
  private grid: WarHeatmapGrid = {
    rows: [],
    columns: [],
    values: [],
    second: [],
    warnings: [],
  };

  private baseline: WarHeatmapGrid | undefined;

  private cells = new Map<
    string,
    { row: number; column: number; value: number | null }
  >();

  private numbers: number[] = [];

  private merges: WarHeatmapMerge[] = [];

  private leaves: number[] = [];

  private reported = '';

  private brushing = '';

  private dragged = '';

  private visibleCells = 0;

  private useCanvas = false;

  private paint: {
    x: number;
    y: number;
    width: number;
    height: number;
    fill: string;
    opacity: number;
  }[] = [];

  private paintBox = { x: 0, y: 0, width: 0, height: 0 };

  private colorCache = new Map<string, string>();

  private tiles?: TileManager;

  private tileMatrix: (number | null)[][] = [];

  private tileRange = '';

  private tileFlush?: ReturnType<typeof setTimeout>;

  private refineTimer?: ReturnType<typeof setTimeout>;

  private job?: CrunchJob;

  private cost = 0;

  /** Version of the theme document format. */
  readonly themeVersion = 1;

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(getHeatmapHost(this).refineTimer);
    clearTimeout(getHeatmapHost(this).tileFlush);
    getHeatmapHost(this).tileFlush = undefined;
    getHeatmapHost(this).tiles?.destroy();
    getHeatmapHost(this).job?.cancel();
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    const table = this.renderRoot.querySelector('svg');
    table?.setAttribute('role', 'group');
    table?.setAttribute('aria-roledescription', 'heat map grid');
    this.paintCanvas();
    if (changed.has('tileLoader') || changed.has('tileSize'))
      void getHeatmapHost(this).startTiles();
    if (
      getHeatmapHost(this).refinementSteps > 0 &&
      ['data', 'rows', 'columns', 'variant', 'refinementSteps', 'cluster'].some(
        (key) => changed.has(key),
      )
    )
      getHeatmapHost(this).restartRefinement();
    if (getHeatmapHost(this).refinementSteps === 0 && getHeatmapHost(this).refineStep !== 0)
      getHeatmapHost(this).refineStep = 0;
  }

  protected override hasNoData(): boolean {
    // Tiles arrive later: the empty grid is drawn so the visible range can be requested.
    return getHeatmapHost(this).tileLoader || this.isAwaitingGrid() ? false : super.hasNoData();
  }

  protected override draw(marks: WarChartMark[], box: ChartBox,): SVGTemplateResult {
    return getSteadyPicture(this, this.isAwaitingGrid(), () => draw(getHeatmapHost(this), marks, box));
  }

  /** True while the reader of this variant is on its way. */
  private isAwaitingGrid(): boolean {
    return isAwaitingChunk(this, getHeatmapHost(this).variant !== 'matrix');
  }

  private renderScale() { return renderScale(getHeatmapHost(this)); }

  override render() {
    const detail = getHeatmapHost(this).detail_ as { key: string } | null;
    return html`${
      detail
        ? html`<nav part="breadcrumb">
            <button type="button" @click=${() => getHeatmapHost(this).drillUp()}>
              ${this.text.back}
            </button>
            ${detail.key}
          </nav>`
        : nothing
    }${getHeatmapHost(this).scaleLegend === 'top' ? this.renderScale() : nothing}${super.render()}${
      getHeatmapHost(this).scaleLegend === 'bottom' ? this.renderScale() : nothing
    }${
      getHeatmapHost(this).summary
        ? html`<p part="summary" style="font-size:0.85em">
            ${getHeatmapHost(this).getSummary()}
          </p>`
        : nothing
    }`;
  }

  private parseRecords(records: unknown[]): WarHeatmapGrid { return parseGrid(getHeatmapHost(this), records); }

  /** Applies windowing, collapsed groups, ordering and clustering. */
  private arrange(grid: WarHeatmapGrid): WarHeatmapGrid { return arrange(getHeatmapHost(this), grid); }

  protected override willUpdate(changed: PropertyValues): void {
    // New data is the moment to ask again for a chunk that failed to load.
    if (changed.has('data')) this.requestUpdate();
    super.willUpdate(changed);
  }

  protected override buildMarks(records: unknown[]): WarChartMark[] {
    // The cells on screen stay until the reader of the new variant arrives.
    if (this.marks.length && this.isAwaitingGrid()) return this.marks;
    return createGridMarks(getHeatmapHost(this), records);
  }

  /** Text of a categorical cell. */
  private category(row: string, column: string, source: unknown[],): { row: string; column: string; category: string } | undefined { return category(getHeatmapHost(this), row, column, source); }

  /** Paints the cell fills of the canvas backend under the interactive SVG layer. */
  private paintCanvas(): void { paintCanvas(getHeatmapHost(this)); }

  override async toSVG(): Promise<string> {
    const node = this.renderRoot.querySelector('svg');
    const canvas = this.renderRoot.querySelector<HTMLCanvasElement>(
      'canvas[part="paint"]',
    );
    if (!node || !canvas || !getHeatmapHost(this).useCanvas) return super.toSVG();
    // The canvas layer is part of the picture: embed it as an image while exporting.
    const image = this.ownerDocument.createElementNS(
      'http://www.w3.org/2000/svg',
      'image',
    );
    image.setAttribute('href', canvas.toDataURL?.('image/png') ?? '');
    image.setAttribute('width', node.getAttribute('width') ?? '');
    image.setAttribute('height', node.getAttribute('height') ?? '');
    node.prepend(image);
    try {
      return await super.toSVG();
    } finally {
      image.remove();
    }
  }
}
