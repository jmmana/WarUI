import { svg, type PropertyDeclarations, type SVGTemplateResult } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import {
  seriesColor,
  toNumber,
  WarChartElement,
  type ChartBox,
} from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { arcPath, polar, shares, spread } from './pie-chart-geometry.js';

export type WarPieChartType =
  'pie' | 'donut' | 'semi' | 'rose' | 'sunburst' | 'rings';
export type WarPieChartLabels = 'none' | 'inside' | 'outside';
export type WarPieChartLabelContent =
  'label' | 'value' | 'percent' | 'label-percent' | 'label-value' | 'rank';

export interface WarPieChartSeries {
  name: string;
  data: unknown[];
}

export interface WarPieChartSliceContext {
  cx: number;
  cy: number;
  inner: number;
  outer: number;
  from: number;
  to: number;
  mark: WarChartMark;
}

interface Slice {
  mark: WarChartMark;
  from: number;
  to: number;
  inner: number;
  outer: number;
}

/**
 * Pie, donut, semi-circle, rose, sunburst and progress ring chart. Angles are
 * degrees clockwise from twelve o'clock.
 *
 * @element war-pie-chart
 * @fires {CustomEvent} war-item-click - A slice was activated (cancelable).
 * @fires {CustomEvent} war-item-hover - The pointer entered a slice.
 * @fires {CustomEvent} war-item-menu - Context menu of a slice was requested (cancelable).
 * @fires {CustomEvent} war-selection-change - The selection changed.
 * @fires {CustomEvent} war-legend-toggle - A slice is about to be shown or hidden (cancelable).
 * @fires {CustomEvent} war-drill - The drill path changed.
 * @fires {CustomEvent} war-rotate - The user rotated the chart.
 * @fires {CustomEvent} war-data-warning - Records were skipped or adjusted.
 * @fires {CustomEvent} war-data-error - Records could not be used.
 * @fires {CustomEvent} war-load - `source` delivered records.
 * @fires {CustomEvent} war-frame-change - The shown period changed.
 * @fires {CustomEvent} war-theme-change - The theme changed.
 * @slot center - Content placed in the hole of a donut.
 * @slot header - Content above the chart.
 * @slot footer - Content below the chart.
 * @slot loading - Replaces the loading state.
 * @slot error - Replaces the error state.
 * @slot empty - Replaces the empty state.
 * @csspart chart - The figure.
 * @csspart mark - One slice.
 * @csspart mark-selected - A selected slice.
 * @csspart slice-label - One slice label.
 * @csspart center - Centre text.
 * @csspart legend - The legend.
 * @csspart tooltip - The tooltip.
 * @csspart table - The data table.
 * @cssprop --war-chart-color-1 - First slice colour (up to 12).
 * @cssprop --war-chart-stroke - Slice outline colour.
 * @cssprop --war-chart-dim-opacity - Opacity of unrelated slices.
 */
export class WarPieChart extends WarChartElement {
  static override properties: PropertyDeclarations = {
    type: { type: String, reflect: true },
    series: { attribute: false },
    innerRadius: { type: Number, attribute: 'inner-radius' },
    startAngle: { type: Number, attribute: 'start-angle' },
    sweep: { type: Number },
    counterClockwise: { type: Boolean, attribute: 'counter-clockwise' },
    padAngle: { type: Number, attribute: 'pad-angle' },
    cornerRadius: { type: Number, attribute: 'corner-radius' },
    exploded: { attribute: false },
    explodeOffset: { type: Number, attribute: 'explode-offset' },
    labels: { type: String },
    labelContent: { type: String, attribute: 'label-content' },
    labelFormat: { attribute: false },
    minLabelPercent: { type: Number, attribute: 'min-label-percent' },
    highlightMax: { type: Boolean, attribute: 'highlight-max' },
    centerLabel: { type: String, attribute: 'center-label' },
    centerValue: { type: String, attribute: 'center-value' },
    total: { type: Number },
    percentPrecision: { type: Number, attribute: 'percent-precision' },
    exactPercent: { type: Boolean, attribute: 'exact-percent' },
    zeroPolicy: { type: String, attribute: 'zero-policy' },
    negativePolicy: { type: String, attribute: 'negative-policy' },
    groupBelow: { type: Number, attribute: 'group-below' },
    maxSlices: { type: Number, attribute: 'max-slices' },
    rotation: { type: Number },
    rotatable: { type: Boolean },
    tilt: { type: Number },
    sliceShadow: { type: Boolean, attribute: 'slice-shadow' },
    images: { attribute: false },
    sliceShape: { attribute: false },
  };

  declare type: WarPieChartType;
  /** Several rings, one per series, outermost last. */
  declare series: WarPieChartSeries[] | undefined;
  /** Hole size from 0 to 0.95 of the radius. */
  declare innerRadius: number | undefined;
  declare startAngle: number | undefined;
  declare sweep: number | undefined;
  declare counterClockwise: boolean;
  declare padAngle: number;
  declare cornerRadius: number;
  /** Keys of slices pulled out of the pie. */
  declare exploded: string[];
  declare explodeOffset: number;
  declare labels: WarPieChartLabels;
  declare labelContent: WarPieChartLabelContent;
  declare labelFormat: ((mark: WarChartMark) => string) | undefined;
  declare minLabelPercent: number;
  declare highlightMax: boolean;
  declare centerLabel: string;
  /** `total`, `active` (hovered slice or total) or any text. */
  declare centerValue: string;
  /** Fixed whole; the remainder stays empty. */
  declare total: number | undefined;
  declare percentPrecision: number;
  declare exactPercent: boolean;
  declare zeroPolicy: 'hide' | 'show';
  declare negativePolicy: 'error' | 'absolute' | 'skip';
  /** Slices under this percentage join one "Other" slice that can be drilled. */
  declare groupBelow: number;
  declare maxSlices: number;
  declare rotation: number;
  declare rotatable: boolean;
  /** Degrees of a decorative 3D tilt. */
  declare tilt: number;
  declare sliceShadow: boolean;
  /** Image URL by slice label, drawn inside the slice. */
  declare images: Record<string, string> | undefined;
  /** Returns the SVG path of a slice in place of the built-in arc. */
  declare sliceShape: ((slice: WarPieChartSliceContext) => string) | undefined;

  private warnings: string[] = [];
  private reported = '';
  private drag: { start: number; from: number; moved: boolean } | null = null;

  constructor() {
    super();
    this.type = 'pie';
    this.counterClockwise = false;
    this.padAngle = 0;
    this.cornerRadius = 0;
    this.exploded = [];
    this.explodeOffset = 12;
    this.labels = 'none';
    this.labelContent = 'percent';
    this.minLabelPercent = 4;
    this.highlightMax = false;
    this.centerLabel = '';
    this.centerValue = '';
    this.percentPrecision = 1;
    this.exactPercent = false;
    this.zeroPolicy = 'hide';
    this.negativePolicy = 'error';
    this.groupBelow = 0;
    this.maxSlices = 0;
    this.rotation = 0;
    this.rotatable = false;
    this.tilt = 0;
    this.sliceShadow = false;
  }

  /** Problems found in the current records. */
  getWarnings(): string[] {
    return [...this.warnings];
  }

  private clean(records: unknown[]): WarChartMark[] {
    const out: WarChartMark[] = [];
    const seen = new Set<string>();
    for (const mark of this.readRecords(records)) {
      if (seen.has(mark.key)) {
        this.warnings.push(`Duplicate label "${mark.label}"`);
        mark.key = `${mark.label} (${out.length + 1})`;
      }
      seen.add(mark.key);
      if (!Number.isFinite(mark.value)) {
        if (!mark.children) this.warnings.push(`No value for "${mark.label}"`);
        mark.value = mark.children
          ? this.clean(mark.children).reduce((a, m) => a + m.value, 0)
          : 0;
      }
      if (mark.value < 0) {
        this.warnings.push(`Negative value for "${mark.label}"`);
        if (this.negativePolicy === 'error')
          throw new Error(`Negative value for "${mark.label}"`);
        if (this.negativePolicy === 'skip') continue;
        mark.value = -mark.value;
      }
      if (mark.value === 0 && this.zeroPolicy === 'hide') continue;
      out.push(mark);
    }
    return out;
  }

  private group(marks: WarChartMark[]): WarChartMark[] {
    const sum = marks.reduce((a, m) => a + m.value, 0);
    let small = this.groupBelow
      ? marks.filter((m) => (m.value / sum) * 100 < this.groupBelow)
      : [];
    if (this.maxSlices > 1 && marks.length - small.length >= this.maxSlices) {
      const keep = [...marks]
        .sort((a, b) => b.value - a.value)
        .slice(0, this.maxSlices - 1);
      small = marks.filter((m) => !keep.includes(m));
    }
    if (small.length < 2) return marks;
    const label = this.text.other;
    return [
      ...marks.filter((m) => !small.includes(m)),
      {
        key: label,
        label,
        color: 'var(--war-chart-other-color, var(--war-color-border))',
        value: small.reduce((a, m) => a + m.value, 0),
        children: small.map((m) => ({
          [this.labelField]: m.label,
          [this.valueField]: m.value,
        })),
        raw: small.map((m) => m.raw),
      },
    ];
  }

  private prepare(records: unknown[]): WarChartMark[] {
    const marks = this.group(this.sortMarks(this.clean(records)));
    marks.forEach((m, i) => (m.color = this.colorFor(m, i)));
    const shown = marks.filter((m) => !this.hiddenKeys.includes(m.label));
    const whole = this.total ?? shown.reduce((a, m) => a + m.value, 0);
    const parts = shares(
      shown.map((m) => m.value),
      whole,
      this.percentPrecision,
      !this.exactPercent,
    );
    shown.forEach((m, i) => (m.percent = parts[i]));
    return marks;
  }

  protected override buildMarks(records: unknown[]): WarChartMark[] {
    this.warnings = [];
    let marks: WarChartMark[];
    if (this.series?.length)
      marks = this.series.flatMap((s) =>
        this.prepare(s.data).map((m) => ({
          ...m,
          series: s.name,
          key: `${s.name}/${m.label}`,
        })),
      );
    else if (this.type === 'sunburst') {
      const walk = (list: WarChartMark[], parent: string): WarChartMark[] =>
        list.flatMap((m) => {
          const key = parent ? `${parent}/${m.label}` : m.label;
          const children = m.children
            ? this.prepare(m.children).map((c) => ({ ...c, color: m.color }))
            : [];
          return [{ ...m, key }, ...walk(children, key)];
        });
      marks = walk(this.prepare(records), '');
    } else marks = this.prepare(records);
    const report = this.warnings.join('\n');
    if (report && report !== this.reported)
      this.emit('data-warning', { warnings: this.getWarnings() });
    this.reported = report;
    return marks;
  }

  protected override legendKey(mark: WarChartMark): string {
    return this.type === 'sunburst' ? mark.key.split('/')[0]! : mark.label;
  }

  protected override legendEntries() {
    const seen = new Map<string, WarChartMark>();
    for (const m of this.marks)
      if (!seen.has(this.legendKey(m))) seen.set(this.legendKey(m), m);
    return [...seen].map(([key, m], index) => ({
      index,
      label: key,
      color: m.color || seriesColor(index),
      hidden: this.hiddenKeys.includes(key),
      active: this.active === key,
      value: this.legendValues ? this.formatValue(m.value) : undefined,
    }));
  }

  private get start(): number {
    return this.startAngle ?? (this.type === 'semi' ? -90 : 0);
  }

  private get span(): number {
    return Math.min(360, this.sweep ?? (this.type === 'semi' ? 180 : 360));
  }

  private get hole(): number {
    const own =
      this.innerRadius ??
      { donut: 0.6, semi: 0.6, rings: 0.3, sunburst: 0.2 }[
        this.type as 'donut'
      ] ??
      0;
    return Math.max(0, Math.min(0.95, own));
  }

  private layout(marks: WarChartMark[], radius: number): Slice[] {
    const hole = radius * this.hole;
    const sign = this.counterClockwise ? -1 : 1;
    const origin = this.start + this.rotation;
    const around = (
      list: WarChartMark[],
      inner: number,
      outer: number,
      from: number,
      span: number,
      whole: number,
    ): Slice[] => {
      let at = from;
      return list.map((mark) => {
        const size = whole > 0 ? (this.shownValue(mark) / whole) * span : 0;
        const a = origin + sign * at;
        const b = origin + sign * (at + size);
        at += size;
        return { mark, from: Math.min(a, b), to: Math.max(a, b), inner, outer };
      });
    };
    const sum = (list: WarChartMark[]) =>
      list.reduce((a, m) => a + this.shownValue(m), 0);

    if (this.type === 'rings') {
      const width = (radius - hole) / Math.max(1, marks.length);
      const whole = this.total ?? 100;
      return marks.map((mark, i) => {
        const outer = radius - i * width;
        const share = Math.min(1, this.shownValue(mark) / whole);
        const end = origin + sign * share * this.span;
        return {
          mark,
          from: Math.min(origin, end),
          to: Math.max(origin, end),
          inner: outer - width * 0.8,
          outer,
        };
      });
    }
    if (this.type === 'sunburst') {
      const depth = (m: WarChartMark) => m.key.split('/').length;
      const levels = Math.max(1, ...marks.map(depth));
      const width = (radius - hole) / levels;
      const placed: Slice[] = [];
      const place = (parent: string, from: number, span: number) => {
        const level = parent ? parent.split('/').length : 0;
        const children = marks.filter(
          (m) =>
            depth(m) === level + 1 &&
            (!parent || m.key.startsWith(`${parent}/`)),
        );
        let at = from;
        for (const slice of around(
          children,
          hole + level * width,
          hole + (level + 1) * width,
          from,
          span,
          sum(children),
        )) {
          placed.push(slice);
          const size = slice.to - slice.from;
          place(slice.mark.key, at, size);
          at += size;
        }
      };
      place('', 0, this.span);
      return placed;
    }
    if (this.series?.length) {
      const names = this.series.map((s) => s.name);
      const width = (radius - hole) / names.length;
      return names.flatMap((name, i) => {
        const own = marks.filter((m) => m.series === name);
        return around(
          own,
          hole + i * width,
          hole + (i + 1) * width - 2,
          0,
          this.span,
          this.total ?? sum(own),
        );
      });
    }
    if (this.type === 'rose') {
      const max = Math.max(...marks.map((m) => m.value), 0);
      const step = this.span / Math.max(1, marks.length);
      return marks.map((mark, i) => ({
        mark,
        from: origin + (sign > 0 ? i : -i - 1) * step,
        to: origin + (sign > 0 ? i + 1 : -i) * step,
        inner: hole,
        // The area, not the radius, is proportional to the value.
        outer: Math.sqrt(
          hole ** 2 +
            (radius ** 2 - hole ** 2) * (max ? this.shownValue(mark) / max : 0),
        ),
      }));
    }
    return around(marks, hole, radius, 0, this.span, this.total ?? sum(marks));
  }

  private labelText(mark: WarChartMark, rank: number): string {
    if (this.labelFormat) return this.labelFormat(mark);
    const value = this.formatValue(mark.value);
    const percent = this.formatPercent(
      mark.percent ?? 0,
      this.percentPrecision,
    );
    return {
      label: mark.label,
      value,
      percent,
      'label-percent': `${mark.label} ${percent}`,
      'label-value': `${mark.label} ${value}`,
      rank: `#${rank} ${mark.label}`,
    }[this.labelContent];
  }

  private center(box: ChartBox): [number, number, number] {
    const side = this.labels === 'outside' ? Math.min(90, box.width * 0.24) : 0;
    const pad = this.explodeOffset + (this.labels === 'outside' ? 12 : 0);
    // Extent of the swept arc around the centre, so a semicircle uses its box.
    const angles = [this.start, this.start + this.span, 0, 90, 180, 270].filter(
      (a) => (((a - this.start) % 360) + 360) % 360 <= this.span,
    );
    const points = [[0, 0], ...angles.map((a) => polar(0, 0, 1, a))];
    const xs = points.map((p) => p[0]!);
    const ys = points.map((p) => p[1]!);
    const [minX, maxX] = [Math.min(...xs), Math.max(...xs)];
    const [minY, maxY] = [Math.min(...ys), Math.max(...ys)];
    const r = Math.max(
      8,
      Math.min(
        (box.width - 2 * (side + pad)) / (maxX - minX),
        (box.height - 2 * pad) / (maxY - minY),
      ),
    );
    return [
      box.width / 2 - ((minX + maxX) / 2) * r,
      box.height / 2 - ((minY + maxY) / 2) * r,
      r,
    ];
  }

  protected override draw(
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult[] {
    const [cx, cy, radius] = this.center(box);
    const slices = this.layout(marks, radius);
    const top = Math.max(0, ...marks.map((m) => m.value));
    const ranked = [...marks].sort((a, b) => b.value - a.value);
    const outside: { slice: Slice; mid: number; y: number }[] = [];
    const drawn = slices.map((slice, index) => {
      const { mark } = slice;
      const mid = (slice.from + slice.to) / 2;
      const span = slice.to - slice.from;
      const pad = span > this.padAngle && span < 360 ? this.padAngle / 2 : 0;
      const from = slice.from + pad;
      const to = slice.to - pad;
      const out =
        this.exploded.includes(mark.key) ||
        this.selected.includes(mark.key) ||
        (this.highlightMax && mark.value === top);
      const [dx, dy] = out ? polar(0, 0, this.explodeOffset, mid) : [0, 0];
      const d = this.sliceShape
        ? this.sliceShape({
            cx,
            cy,
            inner: slice.inner,
            outer: slice.outer,
            from,
            to,
            mark,
          })
        : arcPath(
            cx,
            cy,
            slice.inner,
            slice.outer,
            from,
            to,
            this.cornerRadius,
          );
      const middle = (slice.inner + slice.outer) / (slice.inner ? 2 : 1.6);
      const [lx, ly] = polar(cx, cy, middle, mid);
      const share = mark.percent ?? 0;
      const labelled = share >= this.minLabelPercent;
      const rank = ranked.indexOf(mark) + 1;
      const image = this.images?.[mark.label];
      if (labelled && this.labels === 'outside')
        outside.push({ slice, mid, y: polar(cx, cy, radius + 10, mid)[1] });
      const track =
        this.type === 'rings'
          ? svg`<path aria-hidden="true" d=${arcPath(cx, cy, slice.inner, slice.outer, this.start, this.start + this.span)} style="fill:var(--war-chart-track-color, var(--war-color-border));opacity:0.35"></path>`
          : '';
      return svg`${track}${this.mark(
        mark,
        index,
        svg`<path class="shape" fill-rule="evenodd" d=${d} style="fill:${this.fill(mark, marks.indexOf(mark))}"></path>
          ${image ? svg`<image href=${image} x=${lx - 12} y=${ly - 12} width="24" height="24" aria-hidden="true"></image>` : ''}
          ${
            this.labels === 'inside' && labelled
              ? svg`<text part="slice-label" aria-hidden="true" x=${lx} y=${ly} text-anchor="middle" dominant-baseline="middle"
                  style="fill:var(--war-chart-label-color, var(--war-color-on-surface));paint-order:stroke;stroke:var(--war-color-surface);stroke-width:3px">${this.labelText(mark, rank)}</text>`
              : ''
          }`,
        dx || dy ? `translate(${dx} ${dy})` : '',
      )}`;
    });
    for (const side of [1, -1]) {
      const own = outside.filter(
        (o) => (polar(0, 0, 1, o.mid)[0] >= 0 ? 1 : -1) === side,
      );
      const ys = spread(
        own.map((o) => o.y),
        15,
        8,
        box.height - 8,
      );
      own.forEach((o, i) => {
        const [ax, ay] = polar(cx, cy, o.slice.outer, o.mid);
        const [bx] = polar(cx, cy, radius + 10, o.mid);
        const x = cx + side * (radius + 14);
        const rank = ranked.indexOf(o.slice.mark) + 1;
        drawn.push(svg`<g aria-hidden="true" part="slice-label">
          <polyline class="grid-line" points="${ax},${ay} ${bx},${ys[i]} ${x},${ys[i]}"></polyline>
          <text x=${x + side * 3} y=${ys[i]!} dominant-baseline="middle" text-anchor=${side > 0 === (this.direction === 'ltr') ? 'start' : 'end'}>${this.labelText(o.slice.mark, rank)}</text></g>`);
      });
    }
    drawn.push(this.centerContent(marks, cx, cy));
    return drawn;
  }

  private centerContent(
    marks: WarChartMark[],
    cx: number,
    cy: number,
  ): SVGTemplateResult {
    if (!this.centerValue && !this.centerLabel) return svg``;
    const active =
      this.centerValue === 'active'
        ? marks.find((m) => m.key === this.active)
        : undefined;
    const computed =
      this.centerValue === 'total' || this.centerValue === 'active';
    const sum = marks.reduce((a, m) => a + this.shownValue(m), 0);
    const value = computed
      ? this.formatValue(active ? active.value : Math.round(sum * 100) / 100)
      : this.centerValue;
    const label =
      active?.label ?? (this.centerLabel || (computed ? this.text.total : ''));
    const y = this.type === 'semi' ? cy - 14 : cy;
    return svg`<g part="center" text-anchor="middle">
      <text x=${cx} y=${y} style="font-size:1.6em;font-weight:700">${value}</text>
      <text x=${cx} y=${y + 18}>${label}</text></g>`;
  }

  /** Total of the visible slices. */
  getTotal(): number {
    return this.visible().reduce((a, m) => a + (toNumber(m.value) ?? 0), 0);
  }

  private angleOf(event: PointerEvent): number {
    const box = this.renderRoot.querySelector('svg')!.getBoundingClientRect();
    return (
      (Math.atan2(
        event.clientX - box.x - box.width / 2,
        box.y + box.height / 2 - event.clientY,
      ) *
        180) /
      Math.PI
    );
  }

  private rotate(degrees: number): void {
    this.rotation = Math.round(((degrees % 360) + 360) % 360);
    this.emit('rotate', { rotation: this.rotation });
  }

  private readonly down = (event: PointerEvent) => {
    if (!this.rotatable) return;
    this.drag = {
      start: this.angleOf(event),
      from: this.rotation,
      moved: false,
    };
  };

  private readonly move = (event: PointerEvent) => {
    if (!this.drag || !(event.buttons & 1)) return;
    const turn = this.angleOf(event) - this.drag.start;
    if (Math.abs(turn) > 3) this.drag.moved = true;
    if (this.drag.moved) this.rotate(this.drag.from + turn);
  };

  private readonly up = (event: Event) => {
    // A drag must not also select the slice under the pointer.
    if (event.type === 'click' && this.drag?.moved) event.stopPropagation();
    if (event.type === 'click') this.drag = null;
  };

  private readonly keys = (event: KeyboardEvent) => {
    if (!this.rotatable || (event.key !== '[' && event.key !== ']')) return;
    event.preventDefault();
    this.rotate(this.rotation + (event.key === ']' ? 15 : -15));
  };

  override connectedCallback(): void {
    super.connectedCallback();
    const root = this.renderRoot as ShadowRoot;
    const listeners = [
      ['pointerdown', this.down],
      ['pointermove', this.move],
      ['click', this.up],
      ['keydown', this.keys],
    ] as const;
    for (const [name, run] of listeners)
      root.addEventListener(name, run as EventListener, true);
    this.disposables.add(() => {
      for (const [name, run] of listeners)
        root.removeEventListener(name, run as EventListener, true);
    });
  }

  protected override updated(): void {
    const node = this.renderRoot.querySelector<SVGSVGElement>('svg');
    if (!node) return;
    node.style.transform = this.tilt
      ? `perspective(600px) rotateX(${this.tilt}deg)`
      : '';
    node.style.filter = this.sliceShadow
      ? 'drop-shadow(var(--war-chart-shadow, 0 4px 6px color-mix(in srgb, var(--war-color-on-surface) 35%, transparent)))'
      : '';
    node.style.touchAction = this.rotatable ? 'none' : '';
  }
}

defineWarElement('pie-chart', WarPieChart);

declare global {
  interface HTMLElementTagNameMap {
    'war-pie-chart': WarPieChart;
  }
}
