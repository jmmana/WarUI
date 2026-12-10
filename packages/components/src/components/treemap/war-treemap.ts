import { svg, type PropertyDeclarations, type SVGTemplateResult } from 'lit';
import { cssomText } from '../../base/cssom-style.js';
import { defineWarElement } from '../../base/registration.js';
import { field, type ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { WarHierarchyElement } from '../chart-kit/hierarchy-element.js';
import type { WarHierarchyNode } from '../chart-kit/hierarchy.js';
import {
  treemapLayout,
  type WarTreemapRect,
  type WarTreemapTile,
} from './treemap-layout.js';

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
    const byKey = new Map(marks.map((m, i) => [m.key, [m, i] as const]));
    const out: SVGTemplateResult[] = [];
    this.rects = new Map();
    const place = (
      list: WarHierarchyNode[],
      area: WarTreemapRect,
      depth: number,
    ) => {
      let own = list.filter((n) => n.value > 0);
      if (this.stable) {
        for (const n of own)
          if (!this.order.has(n.key)) this.order.set(n.key, this.order.size);
        own = [...own].sort(
          (a, b) => this.order.get(a.key)! - this.order.get(b.key)!,
        );
      }
      const values = own.map((n) => n.value);
      const rects =
        this.layout?.(values, area) ??
        treemapLayout(values, area, this.tile, depth, this.ratio);
      own.forEach((node, i) => {
        const raw = rects[i]!;
        const r = {
          x: raw.x + this.gap / 2,
          y: raw.y + this.gap / 2,
          width: Math.max(0, raw.width - this.gap),
          height: Math.max(0, raw.height - this.gap),
        };
        if (Math.min(r.width, r.height) < this.minTile) return;
        const entry = byKey.get(node.key);
        if (!entry) return;
        const [mark, index] = entry;
        this.rects.set(node.key, r);
        const branch = node.children.length > 0;
        const round = this.shape === 'ellipse' || this.tile === 'pack';
        const shape = round
          ? svg`<ellipse class="shape" cx=${r.x + r.width / 2} cy=${r.y + r.height / 2} rx=${r.width / 2} ry=${r.height / 2} style=${cssomText(this.shapeStyle(mark, index))}></ellipse>`
          : svg`<rect class="shape" x=${r.x} y=${r.y} width=${r.width} height=${r.height} rx=${Math.min(this.radius, r.width / 2, r.height / 2)} style=${cssomText(this.shapeStyle(mark, index))}></rect>`;
        const image = this.imageField
          ? (field(node.raw, this.imageField) as string | undefined)
          : undefined;
        const header = branch && this.headers && !round;
        const text = branch && !header ? '' : this.labelOf(mark);
        const room = Math.floor((r.width - 6) / 7);
        const fitted =
          text.length <= room
            ? text
            : room > 1
              ? `${text.slice(0, room - 1)}…`
              : '';
        const x =
          this.labelAlign === 'center' || round
            ? r.x + r.width / 2
            : this.labelAlign === 'end'
              ? r.x + r.width - 3
              : r.x + 3;
        const anchor =
          this.labelAlign === 'center' || round
            ? 'middle'
            : this.labelAlign === 'end'
              ? 'end'
              : 'start';
        const y = round && !branch ? r.y + r.height / 2 + 4 : r.y + 13;
        out.push(
          this.nodeMark(
            mark,
            index,
            svg`${shape}
              ${image ? svg`<image href=${image} x=${r.x + r.width / 2 - 10} y=${r.y + r.height / 2 - 10} width="20" height="20" aria-hidden="true"></image>` : ''}
              ${
                fitted && r.height >= 15
                  ? svg`<text part="node-label" aria-hidden="true" x=${x} y=${y} text-anchor=${anchor} paint-order="stroke" stroke="var(--war-color-surface)" stroke-width="3px">${fitted}</text>`
                  : ''
              }`,
          ),
        );
        if (!branch) return;
        const top = header ? this.headerSize : this.padding;
        place(
          node.children,
          {
            x: r.x + this.padding,
            y: r.y + top,
            width: Math.max(0, r.width - this.padding * 2),
            height: Math.max(0, r.height - top - this.padding),
          },
          depth + 1,
        );
      });
    };
    place(roots, { x: 0, y: 0, width: box.width, height: box.height }, 1);
    return out;
  }
}

defineWarElement('treemap', WarTreemap);

declare global {
  interface HTMLElementTagNameMap {
    'war-treemap': WarTreemap;
  }
}
