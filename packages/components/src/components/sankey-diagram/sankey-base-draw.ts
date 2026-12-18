import type { WarSankeyDiagram } from './war-sankey-diagram.js';
import type * as Drag from './features/drag.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { type ChartBox, seriesColor, toNumber } from '../chart-kit/chart-element.js';
import { type SVGTemplateResult, svg } from 'lit';
import { clip } from './sankey-text.js';
import type { SankeyLayout } from './sankey-layout.js';
import { getSankeyHost, type SankeyHost } from './sankey-host.js';
import { SankeyBaseGeometry } from './sankey-base-geometry.js';

type DrawLink = SankeyLayout['links'][number];
type DrawNode = SankeyLayout['nodes'][number];
type SankeyMetric = ReturnType<SankeyBaseDraw['getMetrics']>[number];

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
    const metrics = new Map(this.getMetrics().map((m) => [m.key, m]));
    const out = marks.flatMap((mark, i) =>
      this.renderNode(context, metrics, mark, i),
    );
    const [tx, ty] = host.pan;
    return [
      svg`<rect width=${box.width} height=${box.height} fill="transparent" style="cursor:grab" @pointerdown=${(e: PointerEvent) => host.onPan(e)}></rect>`,
      svg`<g style="transform:translate(${tx}px,${ty}px) scale(${host.zoom});transform-origin:0 0">${links}${out}</g>`,
    ];
  }

  /** Builds what the link and node templates share: coordinates, maps and highlights. */
  private createDrawContext(layout: SankeyLayout, marks: WarChartMark[]): DrawContext {
    const host = getSankeyHost(this);
    const g = host.geometry;
    const vertical = host.orientation === 'vertical';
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
      layout,
      g,
      vertical,
      rtl,
      px,
      nodeW: host.compact ? Math.min(8, host.nodeWidth) : host.nodeWidth,
      at: new Map(layout.nodes.map((n) => [n.key, n])),
      color: new Map(marks.map((m, i) => [m.key, { mark: m, index: i }])),
      lit: this.highlightKeys,
      anomalies: host.anomalies
        ? new Set(this.getAnomalies())
        : new Set<string>(),
      uid: this.uid,
    };
  }

  /** Computes the curve of one link, forward, back or vertical. */
  private computeLinkPath(context: DrawContext, l: DrawLink, i: number): string {
    const host = getSankeyHost(this);
    const { at, px, nodeW, vertical, g } = context;
    const s = at.get(l.source)!;
    const t = at.get(l.target)!;
    const [x0, y0] = px(s.u + nodeW, l.v0);
    const [x1, y1] = px(t.u, l.v1);
    if (l.back) {
      const low = vertical ? 0 : g.top + g.breadth + 22 + (i % 3) * 5;
      return vertical
        ? `M${x0} ${y0}C${x0 + 60} ${y0} ${x1 + 60} ${y1} ${x1} ${y1}`
        : `M${x0} ${y0}C${x0 + 60} ${y0} ${x0 + 60} ${low} ${(x0 + x1) / 2} ${low}S${x1 - 60} ${y1} ${x1} ${y1}`;
    }
    if (vertical)
      return `M${x0} ${y0}C${x0} ${y0 + (y1 - y0) * host.curvature} ${x1} ${y0 + (y1 - y0) * (1 - host.curvature)} ${x1} ${y1}`;
    const m = x0 + (x1 - x0) * host.curvature;
    const n = x0 + (x1 - x0) * (1 - host.curvature);
    return `M${x0} ${y0}C${m} ${y0} ${n} ${y1} ${x1} ${y1}`;
  }

  /** Renders one link with its gradient, label and unusual-flow mark. */
  private renderLink(context: DrawContext, l: DrawLink, i: number) {
    const host = getSankeyHost(this);
    const { at, color, px, nodeW, vertical, g, lit, anomalies, uid } = context;
    const s = at.get(l.source)!;
    const t = at.get(l.target)!;
    const [x0, y0] = px(s.u + nodeW, l.v0);
    const [x1, y1] = px(t.u, l.v1);
    const d = this.computeLinkPath(context, l, i);
    const src = color.get(l.source)?.mark.color ?? seriesColor(0);
    const tgt = color.get(l.target)?.mark.color ?? seriesColor(0);
    const gradient = host.linkColor === 'gradient';
    const stroke = gradient
      ? `url(#${uid}-g${i})`
      : host.linkColor === 'target'
        ? tgt
        : host.linkColor === 'neutral'
          ? 'var(--war-color-on-surface)'
          : src;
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
    return svg`
      ${gradient ? svg`<defs><linearGradient id="${uid}-g${i}" gradientUnits="userSpaceOnUse" x1=${x0} y1=${vertical ? y0 : 0} x2=${x1} y2=${vertical ? y1 : 0}><stop offset="0" stop-color=${src}></stop><stop offset="1" stop-color=${tgt}></stop></linearGradient></defs>` : ''}
      <path part="link" class="link ${l.back ? 'back' : ''} ${host.flow ? 'flow' : ''}" data-link=${l.id} data-testid="link" role="img" tabindex="-1" aria-label=${label}
        d=${d} style="fill:none;stroke:${stroke};stroke-width:${l.back ? Math.min(10, Math.max(2, l.width)) : Math.max(1, l.width)};stroke-opacity:${faded ? 0.07 : picked ? 0.85 : host.linkOpacity};${host.flow ? 'stroke-dasharray:8 6;animation:war-sankey-flow 1.2s linear infinite;' : ''}${anomalies.has(l.id) ? 'filter:drop-shadow(0 0 3px var(--war-color-danger));' : ''}cursor:pointer"
        @click=${(e: MouseEvent) => this.handleLinkClick(l, e)}><title>${label}</title></path>
      ${anomalies.has(l.id) ? svg`<text aria-hidden="true" x=${mx} y=${my - 4} text-anchor="middle" style="font-size:9px;fill:var(--war-color-danger)">unusual</text>` : ''}
      ${
        host.linkValues && (l.width > 6 || host.compact === false)
          ? svg`<text part="link-label" aria-hidden="true" x=${mx} y=${my} text-anchor="middle" dominant-baseline="central"
              style="font-size:${host.fontSize - 1}px;fill:var(--war-color-on-surface);paint-order:stroke;stroke:var(--war-color-surface);stroke-width:3px">${host.percent === 'total' ? this.formatPercent((l.value / this.totalFlow()) * 100, 0) : this.formatValue(l.value)}</text>`
          : ''
      }`;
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

  /** Lists the label lines of a node: name, wrapped rest, values and rates. */
  private formatNodeLines(mark: WarChartMark, m: SankeyMetric): string[] {
    const host = getSankeyHost(this);
    const extra = [
      host.nodeValues ? this.formatValue(mark.value) : '',
      host.percent === 'node' && mark.percent !== undefined
        ? this.formatPercent(mark.percent, 0)
        : '',
      host.netFlow && m.net
        ? `${m.net > 0 ? '+' : '−'}${this.formatValue(Math.abs(m.net))}`
        : '',
      host.rates && m.conversion !== undefined && m.outgoing
        ? `${this.formatPercent(m.conversion, 0)} continue`
        : '',
    ].filter(Boolean);
    return [
      clip(mark.label, host.wrapLabels ? 14 : 22),
      ...(host.wrapLabels && mark.label.length > 14
        ? [clip(mark.label.slice(13).trim(), 14)]
        : []),
      ...extra,
    ];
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
    return vertical
      ? lines.map(
          (l, k) =>
            svg`<text part="node-label" aria-hidden="true" x=${x + n.size / 2} y=${y + w + 12 + k * lh} text-anchor="middle" style="font-size:${host.fontSize}px;fill:var(--war-color-on-surface)">${l}</text>`,
        )
      : lines.map(
          (l, k) =>
            svg`<text part="node-label" aria-hidden="true" x=${host.labels === 'inside' ? rx + w / 2 : toStart ? rx - 6 : rx + w + 6} y=${cy + k * lh} dominant-baseline="central"
              text-anchor=${host.labels === 'inside' ? 'middle' : toStart ? 'end' : 'start'}
              style="font-size:${host.fontSize - (k ? 1 : 0)}px;font-weight:${k ? 400 : 600};fill:var(--war-color-on-surface);${host.labels === 'inside' ? 'paint-order:stroke;stroke:var(--war-color-surface);stroke-width:3px;' : ''}${k ? 'opacity:.75' : ''}">${l}</text>`,
        );
  }

  /** Renders one node: its bar, labels, note and target text. */
  private renderNode(
    context: DrawContext,
    metrics: Map<string, SankeyMetric>,
    mark: WarChartMark,
    i: number,
  ) {
    const host = getSankeyHost(this);
    const { layout, at, vertical, rtl, nodeW: w } = context;
    const n = at.get(mark.key);
    if (!n) return [];
    const [x, y] = context.px(n.u, n.v);
    const rectW = vertical ? Math.max(1, n.size) : w;
    const rectH = vertical ? w : Math.max(1, n.size);
    const rx = rtl ? x - w : x;
    const last = n.layer === layout.layers - 1;
    const toStart = rtl ? !last : last && layout.layers > 1;
    const lines = this.formatNodeLines(mark, metrics.get(mark.key)!);
    const target = toNumber(host.names.get(mark.key)?.target);
    const metTarget = target !== null ? mark.value >= target : undefined;
    const text = this.renderNodeText(context, n, lines, toStart);
    const note = host.annotations?.find((a) => a.key === mark.key);
    return [
      this.mark(
        mark,
        i,
        svg`<rect class="shape" x=${rx} y=${y} width=${rectW} height=${rectH} rx="2"
            style="fill:${this.fill(mark, i)};${host.borders ? 'stroke:var(--war-color-on-surface);stroke-width:1.5px;' : ''}${metTarget === false ? 'stroke:var(--war-color-danger);stroke-width:2px;' : metTarget ? 'stroke:var(--war-color-success);stroke-width:2px;' : ''}${host.draggable ? 'cursor:ns-resize;' : ''}"
            @pointerdown=${(e: PointerEvent) => this.feature<typeof Drag>('drag')?.start(this as unknown as WarSankeyDiagram, e, mark.key, n.v)}></rect>
          ${text}
          ${note && !vertical ? svg`<text part="annotation" x=${toStart ? rx - 6 : rx + w + 6} y=${y + n.size + 10} text-anchor=${toStart ? 'end' : 'start'} style="font-size:${host.fontSize - 1}px;font-style:italic;fill:var(--war-color-on-surface)">${note.text}</text>` : ''}
          ${target !== null ? svg`<text aria-hidden="true" x=${rx + w / 2} y=${y - 3} text-anchor="middle" style="font-size:9px;fill:var(--war-color-on-surface)">target ${this.formatValue(target)}</text>` : ''}`,
      ),
    ];
  }

  private totalFlow(): number {
    const host = getSankeyHost(this);
    return (
      host.shown
        .filter((l) => !host.shown.some((o) => o.target === l.source))
        .reduce((s, l) => s + l.value, 0) || 1
    );
  }
}
