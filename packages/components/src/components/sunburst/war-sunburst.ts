import { isAwaitingChunk, getSteadyPicture } from '../chart-kit/chart-pending.js';
import { svg, type PropertyDeclarations, type SVGTemplateResult } from 'lit';
import { cssomText } from '../../base/cssom-style.js';
import { defineWarElement } from '../../base/registration.js';
import type { ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { WarHierarchyElement } from '../chart-kit/hierarchy-element.js';
import { getArcPath } from './sunburst-arc-path.js';
import { getCutLabel, getReadableTurn, renderArcText } from './sunburst-label.js';
import type { SunburstArc } from './features/rings.js';
import { defineFeatures } from '../../base/features.js';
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

  /** Loaded when one of their properties leaves its default. */
  static override features = defineFeatures({
    ...WarHierarchyElement.features,
    rings: {
      props: {
        variant: 'sunburst',
        labelPlacement: 'inside',
        labelRotation: 'radial',
        radialScale: 'linear',
        ringWeights: undefined,
        padAngle: 0,
        cornerRadius: 0,
      },
      load: () => import('./features/rings.js'),
    },
  });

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

  /** The optional ring code; absent until one of its properties is set. */
  private get ringOptions() {
    return this.feature<typeof import('./features/rings.js')>('rings');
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
    const options = this.ringOptions;
    const icicle = this.variant === 'icicle' && !!options;
    const outside = this.labelPlacement === 'outside' && !icicle;
    const half = this.sweep <= 180;
    const radius =
      (Math.min(box.width / 2, half ? box.height : box.height / 2) -
        (outside ? 46 : 2)) *
      this.outerRadius;
    const cy =
      half && this.startAngle === -90 ? box.height - 4 : box.height / 2;
    const from = icicle ? 0 : radius * this.innerRadius;
    const size = icicle ? box.height : radius;
    const stops =
      options?.getLevelStops(this, count, from, size) ??
      Array.from(
        { length: count + 1 },
        (_, i) => from + (i / count) * (size - from),
      );
    return [box.width / 2, cy, radius, stops, base];
  }

  protected override drawTree(
    roots: WarHierarchyNode[],
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult[] {
    const isShaping =
      this.variant !== 'sunburst' ||
      this.radialScale !== 'linear' ||
      this.ringWeights ||
      this.labelPlacement !== 'inside' ||
      this.padAngle || this.cornerRadius;
    return getSteadyPicture(this, isAwaitingChunk(this, isShaping), () =>
      this.renderRings(roots, marks, box),
    );
  }

  /** Draws every node of the tree. */
  private renderRings(
    roots: WarHierarchyNode[],
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult[] {
    const byKey = new Map(marks.map((m, i) => [m.key, [m, i] as const]));
    const layout = this.getRingLayout(roots, box);
    if (!layout) return [];
    const [cx, cy, radius, stops, base] = layout;
    const icicle = this.variant === 'icicle' && !!this.ringOptions;
    const ring = {
      cx,
      cy,
      mirrored: this.counterClockwise !== (this.direction === 'rtl'),
      width: box.width,
      rtl: this.direction === 'rtl',
    };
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
        const arc = { ...ring, from: a0, part, r0, r1: stops[level + 1]! };
        const content = this.renderArc(mark, index, arc, radius, !node.children.length);
        out.push(this.nodeMark(mark, index, content));
        place(node.children, a0, part);
      }
    };
    place(roots, icicle ? 0 : this.startAngle, icicle ? box.width : this.sweep);
    if (!icicle && this.centerText && this.innerRadius >= 0.2)
      out.push(this.renderCenterLabel(roots, cx, cy, radius));
    return out;
  }

  /** Shape and label of one node. */
  private renderArc(
    mark: WarChartMark,
    index: number,
    arc: SunburstArc,
    radius: number,
    isLeaf: boolean,
  ): SVGTemplateResult {
    const options = this.ringOptions;
    const { cx, cy, mirrored, from, part, r0, r1 } = arc;
    const style = this.shapeStyle(mark, index);
    const to = from + part - (part >= 359.99 ? 0.01 : 0);
    const shape =
      options?.renderArcShape(this, arc, style) ??
      svg`<path class="shape" d=${getArcPath(cx, cy, mirrored, from, to, r0, r1)} style=${cssomText(style)}></path>`;
    const text = this.labelOf(mark);
    const label = !text
      ? ''
      : options
        ? options.renderStyledLabel(this, text, arc, { radius, isLeaf })
        : this.renderArcLabel(text, arc);
    return svg`${shape}${label}`;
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

  /** The default label: inside the arc, along its radius. */
  private renderArcLabel(
    text: string,
    { cx, cy, mirrored, from, part, r0, r1 }: SunburstArc,
  ): SVGTemplateResult | '' {
    const middle = from + part / 2;
    const angle = mirrored ? -middle : middle;
    const a = (angle - 90) * (Math.PI / 180);
    const r = (r0 + r1) / 2;
    const label = getCutLabel(text, Math.floor((r1 - r0) / 7));
    if (!label || (part * Math.PI * r) / 180 < 11) return '';
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    return renderArcText(
      label,
      x,
      y,
      `rotate(${getReadableTurn(angle, true)} ${x} ${y})`,
    );
  }
}

defineWarElement('sunburst', WarSunburst);

declare global {
  interface HTMLElementTagNameMap {
    'war-sunburst': WarSunburst;
  }
}
