import type { WarSankeyDiagram } from './war-sankey-diagram.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { type ChartBox, seriesColor } from '../chart-kit/chart-element.js';
import { type SVGTemplateResult, svg } from 'lit';
import { clip } from './sankey-text.js';
import { getFlowOptions } from './sankey-options.js';
import type { SankeyLayout } from './sankey-layout.js';
import { getSankeyHost, type SankeyHost } from './sankey-host.js';
import { SankeyBaseGeometry } from './sankey-base-geometry.js';

type DrawLink = SankeyLayout['links'][number];
type DrawNode = SankeyLayout['nodes'][number];

/** What the link and node templates share while one draw pass runs. */
interface DrawContext {
  layout: SankeyLayout;
  g: SankeyHost['geometry'];
  vertical: boolean;
  rtl: boolean;
  px: (u: number, v: number) => [number, number];
  nodeW: number;
  at: Map<string, DrawNode>;
  color: Map<string, { mark: WarChartMark; index: number }>;
  lit: readonly string[];
  anomalies: Set<string>;
  /** Values, notes, gradients and comparison; absent until one is asked for. */
  details: typeof import('./features/options.js') | undefined;
  linesOf: (mark: WarChartMark) => string[];
  uid: string;
}

/** Drawing of the nodes and links of the sankey diagram. */
export abstract class SankeyBaseDraw extends SankeyBaseGeometry {
  protected override draw(
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult[] {
    const host = getSankeyHost(this);
    const layout = host.layout;
    if (!layout) return [];
    const context = this.createDrawContext(layout, marks);
    const links = layout.links.map((l, i) => this.renderLink(context, l, i));
    const out = marks.flatMap((mark, i) => this.renderNode(context, mark, i));
    const [tx, ty] = host.pan;
    return [
      svg`<rect width=${box.width} height=${box.height} fill="transparent" style="cursor:grab" @pointerdown=${(e: PointerEvent) => host.onPan(e)}></rect>`,
      svg`<g style="transform:translate(${tx}px,${ty}px) scale(${host.zoom});transform-origin:0 0">${links}${out}</g>`,
    ];
  }

  /** Builds what the link and node templates share: coordinates, maps and highlights. */
  private createDrawContext(layout: SankeyLayout, marks: WarChartMark[]): DrawContext {
    const host = getSankeyHost(this);
    const details = getFlowOptions(this);
    const g = host.geometry;
    const vertical = !!details && host.orientation === 'vertical';
    const rtl = this.direction === 'rtl' && !vertical;
    const total = vertical ? g.breadth : g.length;
    const px = (u: number, v: number): [number, number] => {
      const x = vertical ? g.left + v : g.left + u;
      return [
        rtl ? g.left * 2 + total - x : x,
        vertical ? g.top + u : g.top + v,
      ];
    };
    return {
      details,
      linesOf:
        details?.createLines(this as unknown as WarSankeyDiagram) ??
        ((mark) => [clip(mark.label, 22)]),
      layout,
      g,
      vertical,
      rtl,
      px,
      nodeW: host.compact ? Math.min(8, host.nodeWidth) : host.nodeWidth,
      at: new Map(layout.nodes.map((n) => [n.key, n])),
      color: new Map(marks.map((m, i) => [m.key, { mark: m, index: i }])),
      lit: this.highlightKeys,
      anomalies: new Set(host.anomalies ? this.getAnomalies() : []),
      uid: this.uid,
    };
  }

  /** Computes the curve of one link, forward, back or vertical. */
  private computeLinkPath(context: DrawContext, l: DrawLink, i: number): string {
    const host = getSankeyHost(this);
    const { at, px, nodeW, vertical, g, details } = context;
    const s = at.get(l.source)!;
    const t = at.get(l.target)!;
    const [x0, y0] = px(s.u + nodeW, l.v0);
    const [x1, y1] = px(t.u, l.v1);
    if (vertical)
      return details!.getDownwardPath([x0, y0], [x1, y1], l.back, host.curvature);
    if (l.back) {
      const low = g.top + g.breadth + 22 + (i % 3) * 5;
      return `M${x0} ${y0}C${x0 + 60} ${y0} ${x0 + 60} ${low} ${(x0 + x1) / 2} ${low}S${x1 - 60} ${y1} ${x1} ${y1}`;
    }
    const m = x0 + (x1 - x0) * host.curvature;
    const n = x0 + (x1 - x0) * (1 - host.curvature);
    return `M${x0} ${y0}C${m} ${y0} ${n} ${y1} ${x1} ${y1}`;
  }

  /** Renders one link with its gradient, label and unusual-flow mark. */
  private renderLink(context: DrawContext, l: DrawLink, i: number) {
    const host = getSankeyHost(this);
    const { at, color, px, nodeW, vertical, g, lit, anomalies, uid, details } = context;
    const s = at.get(l.source)!;
    const t = at.get(l.target)!;
    const [x0, y0] = px(s.u + nodeW, l.v0);
    const [x1, y1] = px(t.u, l.v1);
    const d = this.computeLinkPath(context, l, i);
    const src = color.get(l.source)?.mark.color ?? seriesColor(0);
    const tgt = color.get(l.target)?.mark.color ?? seriesColor(0);
    const faded = lit.length
      ? host.traceLinks.size
        ? !host.traceLinks.has(l.id)
        : !(lit.includes(l.source) && lit.includes(l.target))
      : false;
    const picked = host.selectedLinks.includes(l.id);
    const label =
      host.nameOf(l.source) +
      ' to ' +
      host.nameOf(l.target) +
      ': ' +
      this.formatValue(l.value);
    const [mx, my] = vertical
      ? [(x0 + x1) / 2, (y0 + y1) / 2]
      : [(x0 + x1) / 2, l.back ? g.top + g.breadth + 22 : (y0 + y1) / 2];
    const unusual = anomalies.has(l.id);
    const extra = details?.getLinkDecoration(this as unknown as WarSankeyDiagram, l, {
      id: `${uid}-g${i}`,
      from: [x0, y0],
      to: [x1, y1],
      at: [mx, my],
      colors: [src, tgt],
      vertical,
      unusual,
    });
    return svg`
      ${extra?.defs ?? ''}
      <path part="link" class="link ${l.back ? 'back' : ''} ${extra?.motion ?? ''}" data-link=${l.id} data-testid="link" role="img" tabindex="-1" aria-label=${label}
        d=${d} style="fill:none;stroke:${extra?.stroke ?? src};stroke-width:${l.back ? Math.min(10, Math.max(2, l.width)) : Math.max(1, l.width)};stroke-opacity:${faded ? 0.07 : picked ? 0.85 : host.linkOpacity};${extra?.effects ?? ''}cursor:pointer"
        @click=${(e: MouseEvent) => this.handleLinkClick(l, e)}><title>${label}</title></path>
      ${extra?.marks ?? ''}`;
  }

  /** Selects a clicked link unless a `war-link-click` listener cancels it. */
  private handleLinkClick(l: DrawLink, e: MouseEvent): void {
    const host = getSankeyHost(this);
    e.stopPropagation();
    host.usage.linkClicks++;
    if (
      this.emit(
        'link-click',
        {
          id: l.id,
          source: l.source,
          target: l.target,
          value: l.value,
        },
        { cancelable: true },
      )
    )
      this.selectLink(l.id, e.shiftKey);
  }

  /** Renders the label lines of a node beside or under it. */
  private renderNodeText(
    context: DrawContext,
    n: DrawNode,
    lines: string[],
    toStart: boolean,
  ) {
    const host = getSankeyHost(this);
    const { vertical, rtl, nodeW: w } = context;
    const [x, y] = context.px(n.u, n.v);
    const rx = rtl ? x - w : x;
    const lh = host.fontSize + 2;
    const cy = (vertical ? 0 : y + n.size / 2) - ((lines.length - 1) * lh) / 2;
    if (host.labels === 'none') return '';
    if (vertical)
      return context.details!.renderLabelsBelow(lines, x + n.size / 2, y + w + 12, host.fontSize);
    if (host.labels === 'inside' && context.details)
      return context.details.renderLabelsInside(lines, rx + w / 2, cy, host.fontSize);
    return lines.map(
      (l, k) =>
        svg`<text part="node-label" aria-hidden="true" x=${toStart ? rx - 6 : rx + w + 6} y=${cy + k * lh} dominant-baseline="central"
              text-anchor=${toStart ? 'end' : 'start'}
              style="font-size:${host.fontSize - (k ? 1 : 0)}px;font-weight:${k ? 400 : 600};fill:var(--war-color-on-surface);${k ? 'opacity:.75' : ''}">${l}</text>`,
    );
  }

  /** Renders one node: its bar, labels, note and target text. */
  private renderNode(
    context: DrawContext,
    mark: WarChartMark,
    i: number,
  ) {
    const { layout, at, vertical, rtl, nodeW: w } = context;
    const n = at.get(mark.key);
    if (!n) return [];
    const [x, y] = context.px(n.u, n.v);
    const rectW = vertical ? Math.max(1, n.size) : w;
    const rectH = vertical ? w : Math.max(1, n.size);
    const rx = rtl ? x - w : x;
    const last = n.layer === layout.layers - 1;
    const toStart = rtl ? !last : last && layout.layers > 1;
    const lines = context.linesOf(mark);
    const text = this.renderNodeText(context, n, lines, toStart);
    const extra = context.details?.getNodeDecoration(this as unknown as WarSankeyDiagram, mark, { x: rx, y, width: w, size: n.size, atStart: toStart, vertical });
    return [
      this.mark(
        mark,
        i,
        svg`<rect class="shape" x=${rx} y=${y} width=${rectW} height=${rectH} rx="2"
            style="fill:${this.fill(mark, i)};${extra?.outline ?? ''}"
            @pointerdown=${(e: PointerEvent) => context.details?.start(this as unknown as WarSankeyDiagram, e, mark.key, n.v)}></rect>
          ${text}
          ${extra?.notes ?? ''}`,
      ),
    ];
  }

}
