import { svg, type PropertyDeclarations, type SVGTemplateResult } from 'lit';
import { cssomText } from '../../base/cssom-style.js';
import { defineWarElement } from '../../base/registration.js';
import type { ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { WarHierarchyElement } from '../chart-kit/hierarchy-element.js';
import { getArcPath } from './sunburst-arc-path.js';
import { flatten, type WarHierarchyNode } from '../chart-kit/hierarchy.js';

export type WarSunburstVariant = 'sunburst' | 'icicle';
export type WarSunburstLabelPlacement = 'inside' | 'outside';

/**
 * Sunburst: a tree as concentric rings, or as an icicle.
 *
 * @element war-sunburst
 * @fires {CustomEvent} war-item-click - An arc was activated (cancelable).
 * @fires {CustomEvent} war-item-hover - The pointer entered an arc.
 * @fires {CustomEvent} war-item-menu - Context menu of an arc (cancelable).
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
 * @slot center - Content in the middle of the rings.
 * @csspart mark - One arc.
 * @csspart node-label - The text of an arc.
 * @csspart center-text - The total in the middle.
 * @csspart breadcrumb - Path to the shown root.
 * @csspart legend - The legend.
 * @csspart tooltip - The tooltip.
 * @csspart table - The data table.
 * @cssprop --war-chart-color-1 - First branch colour (up to 12).
 */
export class WarSunburst extends WarHierarchyElement {
  static override properties: PropertyDeclarations = {
    variant: { type: String, reflect: true },
    innerRadius: { type: Number, attribute: 'inner-radius' },
    outerRadius: { type: Number, attribute: 'outer-radius' },
    ringWeights: { attribute: false },
    radialScale: { type: String, attribute: 'radial-scale' },
    ringGap: { type: Number, attribute: 'ring-gap' },
    startAngle: { type: Number, attribute: 'start-angle' },
    sweep: { type: Number },
    counterClockwise: { type: Boolean, attribute: 'counter-clockwise' },
    padAngle: { type: Number, attribute: 'pad-angle' },
    cornerRadius: { type: Number, attribute: 'corner-radius' },
    minAngle: { type: Number, attribute: 'min-angle' },
    centerText: { type: Boolean, attribute: 'center-text' },
    labelPlacement: { type: String, attribute: 'label-placement' },
    labelRotation: { type: String, attribute: 'label-rotation' },
  };

  declare variant: WarSunburstVariant;
  /** Hole, as a share of the radius from 0 to 0.9. */
  declare innerRadius: number;
  /** Share of the available radius that is used. */
  declare outerRadius: number;
  /** Relative thickness of each level. */
  declare ringWeights: number[] | undefined;
  /** `area` gives outer rings less thickness so equal values look equal. */
  declare radialScale: 'linear' | 'area';
  declare ringGap: number;
  /** Degrees clockwise from the top. */
  declare startAngle: number;
  /** Degrees covered; 180 gives a semicircle. */
  declare sweep: number;
  declare counterClockwise: boolean;
  declare padAngle: number;
  declare cornerRadius: number;
  /** Arcs narrower than this many degrees are not drawn. */
  declare minAngle: number;
  declare centerText: boolean;
  declare labelPlacement: WarSunburstLabelPlacement;
  declare labelRotation: 'radial' | 'tangential' | 'none';

  private arcs = new Map<string, [number, number]>();

  constructor() {
    super();
    this.variant = 'sunburst';
    this.innerRadius = 0.25;
    this.outerRadius = 1;
    this.radialScale = 'linear';
    this.ringGap = 0;
    this.startAngle = 0;
    this.sweep = 360;
    this.counterClockwise = false;
    this.padAngle = 0;
    this.cornerRadius = 0;
    this.minAngle = 0;
    this.centerText = true;
    this.labelPlacement = 'inside';
    this.labelRotation = 'radial';
    this.legend = 'none';
  }

  /** Degrees covered by every drawn node. */
  getAngles(): Record<string, number> {
    return Object.fromEntries(
      [...this.arcs].map(([key, [a, b]]) => [key, b - a]),
    );
  }

  /** Inner and outer position of every level, from 0 to `size`. */
  private levels(count: number, from: number, size: number): number[] {
    const weights = Array.from(
      { length: count },
      (_, i) => this.ringWeights?.[i] ?? 1,
    );
    const total = weights.reduce((a, b) => a + b, 0) || 1;
    let at = 0;
    const stops = [0, ...weights.map((w) => (at += w) / total)];
    return stops.map((s) =>
      this.radialScale === 'area'
        ? Math.sqrt(from * from + s * (size * size - from * from))
        : from + s * (size - from),
    );
  }

  /** Resets the arcs, then returns centre, outer radius, level stops and base depth; none without nodes. */
  private getRingLayout(
    roots: WarHierarchyNode[],
    box: ChartBox,
  ): [number, number, number, number[], number] | undefined {
    this.arcs = new Map();
    const all = flatten(roots);
    if (!all.length) return undefined;
    const base = roots[0]!.depth;
    const count = Math.max(...all.map((n) => n.depth)) - base + 1;
    const icicle = this.variant === 'icicle';
    const outside = this.labelPlacement === 'outside' && !icicle;
    const half = this.sweep <= 180;
    const radius =
      (Math.min(box.width / 2, half ? box.height : box.height / 2) -
        (outside ? 46 : 2)) *
      this.outerRadius;
    const cy =
      half && this.startAngle === -90 ? box.height - 4 : box.height / 2;
    const stops = icicle
      ? this.levels(count, 0, box.height)
      : this.levels(count, radius * this.innerRadius, radius);
    return [box.width / 2, cy, radius, stops, base];
  }

  protected override drawTree(
    roots: WarHierarchyNode[],
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult[] {
    const byKey = new Map(marks.map((m, i) => [m.key, [m, i] as const]));
    const layout = this.getRingLayout(roots, box);
    if (!layout) return [];
    const [cx, cy, radius, stops, base] = layout;
    const icicle = this.variant === 'icicle';
    const mirrored = this.counterClockwise !== (this.direction === 'rtl');
    const out: SVGTemplateResult[] = [];
    const place = (list: WarHierarchyNode[], from: number, size: number) => {
      const total = list.reduce((s, n) => s + n.value, 0);
      const parent = list[0] && this.nodes.get(list[0].parent);
      const whole = Math.max(
        total,
        parent && list[0]!.depth > base ? parent.value : 0,
      );
      let at = from;
      for (const node of list) {
        const part = whole ? (node.value / whole) * size : 0;
        const a0 = at;
        at += part;
        const entry = byKey.get(node.key);
        if (!entry || part <= 0) continue;
        if (!icicle && part < this.minAngle) continue;
        const [mark, index] = entry;
        this.arcs.set(node.key, [a0, a0 + part]);
        const level = node.depth - base;
        const r0 = stops[level]! + (level ? this.ringGap : 0);
        const r1 = stops[level + 1]!;
        const shape = icicle
          ? svg`<rect class="shape" x=${this.direction === 'rtl' ? box.width - a0 - part : a0} y=${r0} width=${part} height=${Math.max(0, r1 - r0)} rx=${this.cornerRadius} style=${cssomText(this.shapeStyle(mark, index))}></rect>`
          : svg`<path class="shape" d=${getArcPath(cx, cy, mirrored, a0, part, this.padAngle, r0, r1, this.cornerRadius)} style=${cssomText(this.shapeStyle(mark, index))}></path>`;
        out.push(
          this.nodeMark(
            mark,
            index,
            svg`${shape}${this.arcLabel(mark, node, a0 + part / 2, part, r0, r1, radius, cx, cy, mirrored, box)}`,
          ),
        );
        place(node.children, a0, part);
      }
    };
    place(roots, icicle ? 0 : this.startAngle, icicle ? box.width : this.sweep);
    if (!icicle && this.centerText && this.innerRadius >= 0.2)
      out.push(this.renderCenterLabel(roots, cx, cy, radius));
    return out;
  }

  /** Total of the shown roots in the hole of the rings. */
  private renderCenterLabel(
    roots: WarHierarchyNode[],
    cx: number,
    cy: number,
    radius: number,
  ): SVGTemplateResult {
    const root = this.nodes.get(this.rootKey);
    const total = roots.reduce((s, n) => s + n.value, 0);
    return svg`<g part="center-text" text-anchor="middle" cursor="${root ? 'pointer' : 'default'}" @click=${() => this.drillUp()}>
          <circle cx=${cx} cy=${cy} r=${Math.max(0, radius * this.innerRadius - 2)} fill="transparent"></circle>
          <text x=${cx} y=${cy - 4}>${root?.label ?? this.text.total}</text>
          <text x=${cx} y=${cy + 12} font-weight="600">${this.formatValue(total)}</text></g>`;
  }

  private arcLabel(
    mark: WarChartMark,
    node: WarHierarchyNode,
    middle: number,
    part: number,
    r0: number,
    r1: number,
    radius: number,
    cx: number,
    cy: number,
    mirrored: boolean,
    box: ChartBox,
  ): SVGTemplateResult | string {
    const text = this.labelOf(mark);
    if (!text) return '';
    const halo =
      'paint-order:stroke;stroke:var(--war-color-surface);stroke-width:3px';
    const cut = (room: number) =>
      text.length <= room
        ? text
        : room > 2
          ? `${text.slice(0, room - 1)}…`
          : '';
    if (this.variant === 'icicle') {
      const label = cut(Math.floor((part - 6) / 7));
      const x = this.direction === 'rtl' ? box.width - middle : middle;
      return svg`<text part="node-label" aria-hidden="true" x=${x} y=${(r0 + r1) / 2 + 4} text-anchor="middle" style=${cssomText(halo)}>${label}</text>`;
    }
    const angle = mirrored ? -middle : middle;
    const a = (angle - 90) * (Math.PI / 180);
    const outer = this.labelPlacement === 'outside' && !node.children.length;
    const r = outer ? radius + 6 : (r0 + r1) / 2;
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    const arc = (part * Math.PI * r) / 180;
    if (outer) {
      if (arc < 11) return '';
      const right = Math.cos(a) >= 0;
      return svg`<text part="node-label" aria-hidden="true" x=${x} y=${y + 4} text-anchor=${right ? 'start' : 'end'}>${cut(6)}</text>`;
    }
    const radial = this.labelRotation === 'radial';
    const label = cut(Math.floor((radial ? r1 - r0 : arc) / 7));
    if (!label || (radial ? arc : r1 - r0) < 11) return '';
    let turn = radial ? angle - 90 : angle;
    turn = ((turn % 360) + 360) % 360;
    if (turn > 90 && turn < 270) turn -= 180;
    return svg`<text part="node-label" aria-hidden="true" x=${x} y=${y} text-anchor="middle" dominant-baseline="middle"
      transform=${this.labelRotation === 'none' ? '' : `rotate(${turn} ${x} ${y})`} style=${cssomText(halo)}>${label}</text>`;
  }
}

defineWarElement('sunburst', WarSunburst);

declare global {
  interface HTMLElementTagNameMap {
    'war-sunburst': WarSunburst;
  }
}
