import { isAwaitingChunk, getSteadyPicture } from '../chart-kit/chart-pending.js';
import { svg, type PropertyDeclarations, type SVGTemplateResult } from 'lit';
import { cssomText } from '../../base/cssom-style.js';
import { defineFeatures } from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import type { ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import {
  getChildArea,
  getInsetRect,
  renderTileLabel,
  renderTileShape,
} from './treemap-tile.js';
import { WarHierarchyElement } from '../chart-kit/hierarchy-element.js';
import type { WarHierarchyNode } from '../chart-kit/hierarchy.js';
import { getSquarifiedRects } from './treemap-squarify.js';
import type { WarTreemapRect, WarTreemapTile } from './treemap-layout.js';

export type WarTreemapShape = 'rect' | 'ellipse';

/**
 * Treemap: nested rectangles whose area follows the value.
 *
 * @element war-treemap
 * @fires {CustomEvent} war-item-click - A tile was activated (cancelable).
 * @fires {CustomEvent} war-item-hover - The pointer entered a tile.
 * @fires {CustomEvent} war-item-menu - Context menu of a tile (cancelable).
 * @fires {CustomEvent} war-selection-change - The selection changed.
 * @fires {CustomEvent} war-legend-toggle - A branch is shown or hidden (cancelable).
 * @fires {CustomEvent} war-drill - The shown root changed.
 * @fires {CustomEvent} war-data-warning - The data has problems.
 * @fires {CustomEvent} war-data-error - Records could not be used.
 * @fires {CustomEvent} war-load - `source` delivered records.
 * @fires {CustomEvent} war-frame-change - The shown period changed.
 * @fires {CustomEvent} war-theme-change - The theme changed.
 * @slot header - Content above the chart.
 * @slot footer - Content below the chart.
 * @csspart mark - One tile.
 * @csspart node-label - The text of a tile.
 * @csspart breadcrumb - Path to the shown root.
 * @csspart legend - The legend.
 * @csspart tooltip - The tooltip.
 * @csspart table - The data table.
 * @cssprop --war-chart-color-1 - First branch colour (up to 12).
 */
export class WarTreemap extends WarHierarchyElement {
  static override properties: PropertyDeclarations = {
    tile: { type: String, reflect: true },
    layout: { attribute: false },
    ratio: { type: Number },
    padding: { type: Number },
    gap: { type: Number },
    headers: { type: Boolean },
    headerSize: { type: Number, attribute: 'header-size' },
    radius: { type: Number },
    shape: { type: String },
    minTile: { type: Number, attribute: 'min-tile' },
    stable: { type: Boolean },
    labelAlign: { type: String, attribute: 'label-align' },
  };

  /** Loaded when one of their properties leaves its default. */
  static override features = defineFeatures({
    ...WarHierarchyElement.features,
    tiles: {
      props: {
        tile: 'squarify',
        shape: 'rect',
        imageField: '',
        stable: false,
        labelAlign: 'start',
      },
      load: () => import('./features/tiles.js'),
    },
  });

  declare tile: WarTreemapTile;
  /** Own layout: returns one rectangle per value. */
  declare layout:
    ((values: number[], box: WarTreemapRect) => WarTreemapRect[]) | undefined;
  /** Wanted width to height ratio of squarified tiles. */
  declare ratio: number;
  /** Space inside a branch around its children. */
  declare padding: number;
  /** Space between tiles. */
  declare gap: number;
  /** Title bar on every branch. */
  declare headers: boolean;
  declare headerSize: number;
  declare radius: number;
  declare shape: WarTreemapShape;
  /** Tiles with a side under this many pixels are not drawn. */
  declare minTile: number;
  /** Keeps the first order of the tiles when values change. */
  declare stable: boolean;
  declare labelAlign: 'start' | 'center' | 'end';

  private readonly order = new Map<string, number>();
  private rects = new Map<string, WarTreemapRect>();

  constructor() {
    super();
    this.tile = 'squarify';
    this.ratio = 1;
    this.padding = 2;
    this.gap = 1;
    this.headers = true;
    this.headerSize = 18;
    this.radius = 0;
    this.shape = 'rect';
    this.minTile = 2;
    this.stable = false;
    this.labelAlign = 'start';
    this.legend = 'none';
  }

  /** Rectangle of every drawn node, in pixels. */
  getLayout(): Record<string, WarTreemapRect> {
    return Object.fromEntries(this.rects);
  }

  protected override drawTree(
    roots: WarHierarchyNode[],
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult[] {
    const isShaping =
      this.tile !== 'squarify' || this.shape !== 'rect' || this.stable;
    return getSteadyPicture(this, isAwaitingChunk(this, isShaping), () =>
      this.renderTileTree(roots, marks, box),
    );
  }

  /** Draws every node of the tree. */
  private renderTileTree(
    roots: WarHierarchyNode[],
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult[] {
    const byKey = new Map(marks.map((m, i) => [m.key, [m, i] as const]));
    const out: SVGTemplateResult[] = [];
    this.rects = new Map();
    this.renderTiles(
      roots,
      { x: 0, y: 0, width: box.width, height: box.height },
      1,
      byKey,
      out,
    );
    return out;
  }

  /** Shape and label of one tile; a branch with a header has no label. */
  private renderTileContent(
    node: WarHierarchyNode,
    r: WarTreemapRect,
    mark: WarChartMark,
    index: number,
    hasHeader: boolean,
  ): SVGTemplateResult {
    const isBranch = node.children.length > 0;
    const text = isBranch && !hasHeader ? '' : this.labelOf(mark);
    const style = cssomText(this.shapeStyle(mark, index));
    return (
      this.feature<typeof import('./features/tiles.js')>(
        'tiles',
      )?.renderStyledTile(this, r, style, { isBranch, text, raw: node.raw }) ??
      svg`${renderTileShape(r, this.radius, style)}${renderTileLabel(r, text)}`
    );
  }

  /** Lays out one level of nodes inside an area and recurses into branches. */
  private renderTiles(
    list: WarHierarchyNode[],
    area: WarTreemapRect,
    depth: number,
    byKey: Map<string, readonly [WarChartMark, number]>,
    out: SVGTemplateResult[],
  ): void {
    const options =
      this.feature<typeof import('./features/tiles.js')>('tiles');
    let own = list.filter((n) => n.value > 0);
    if (this.stable && options)
      own = options.getFirstSeenOrder(own, this.order);
    const values = own.map((n) => n.value);
    const rects =
      this.layout?.(values, area) ??
      options?.layoutTiles(values, area, this.tile, depth, this.ratio) ??
      getSquarifiedRects(values, area, this.ratio);
    own.forEach((node, i) => {
      const r = getInsetRect(rects[i]!, this.gap);
      if (Math.min(r.width, r.height) < this.minTile) return;
      const entry = byKey.get(node.key);
      if (!entry) return;
      const [mark, index] = entry;
      this.rects.set(node.key, r);
      const branch = node.children.length > 0;
      const header = branch && this.headers && !options?.isRoundTile(this);
      const content = this.renderTileContent(node, r, mark, index, header);
      out.push(this.nodeMark(mark, index, content));
      if (!branch) return;
      const top = header ? this.headerSize : this.padding;
      this.renderTiles(
        node.children,
        getChildArea(r, top, this.padding),
        depth + 1,
        byKey,
        out,
      );
    });
  }
}

defineWarElement('treemap', WarTreemap);

declare global {
  interface HTMLElementTagNameMap {
    'war-treemap': WarTreemap;
  }
}
