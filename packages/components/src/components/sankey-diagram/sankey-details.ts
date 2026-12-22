/** Values, rates, notes, targets, unusual flows, gradients, flow motion and comparison of the sankey diagram. */
import { css, svg, type SVGTemplateResult } from 'lit';
import { toNumber } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { getSankeyHost } from './sankey-host.js';
import { clip } from './sankey-text.js';
import type { WarSankeyDiagram } from './war-sankey-diagram.js';

export const styles = css`
  @keyframes war-sankey-flow {
    to {
      stroke-dashoffset: -28;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .link.flow {
      animation: none !important;
    }
  }
`;

/** Returns the writer of the label lines of a node: name, wrapped rest, values and rates. */
export function createLines(diagram: WarSankeyDiagram): (mark: WarChartMark) => string[] {
  const host = getSankeyHost(diagram);
  const metrics = new Map(diagram.getMetrics().map((m) => [m.key, m]));
  return (mark) => {
    const m = metrics.get(mark.key)!;
    const extra = [
      host.nodeValues ? diagram.formatValue(mark.value) : '',
      host.percent === 'node' && mark.percent !== undefined
        ? host.formatPercent(mark.percent, 0)
        : '',
      host.netFlow && m.net
        ? `${m.net > 0 ? '+' : '−'}${diagram.formatValue(Math.abs(m.net))}`
        : '',
      host.rates && m.conversion !== undefined && m.outgoing
        ? `${host.formatPercent(m.conversion, 0)} continue`
        : '',
    ].filter(Boolean);
    return [
      clip(mark.label, host.wrapLabels ? 14 : 22),
      ...(host.wrapLabels && mark.label.length > 14
        ? [clip(mark.label.slice(13).trim(), 14)]
        : []),
      ...extra,
    ];
  };
}

/** What a link gets from the options: paint, gradient, motion, unusual word and value. */
export function getLinkDecoration(
  diagram: WarSankeyDiagram,
  link: { id: string; value: number; width: number },
  look: { id: string; from: [number, number]; to: [number, number]; at: [number, number]; colors: [string, string]; vertical: boolean },
): { defs: SVGTemplateResult | ''; stroke: string; motion: string; effects: string; marks: unknown[] } {
  const unusual = !!diagram.anomalies && diagram.getAnomalies().includes(link.id);
  const [x, y] = look.at;
  const hasValue = diagram.linkValues && (link.width > 6 || diagram.compact === false);
  return {
    defs: diagram.linkColor === 'gradient' ? renderLinkGradient(look) : '',
    stroke: getLinkStroke(diagram.linkColor, look.id, look.colors),
    motion: diagram.flow ? 'flow' : '',
    effects: getLinkEffects(diagram.flow, unusual),
    marks: [
      unusual ? renderUnusualMark(x, y) : '',
      hasValue ? renderLinkValue(diagram, link.value, x, y) : '',
    ],
  };
}

function renderLinkGradient({ id, from, to, vertical, colors }: { id: string; from: [number, number]; to: [number, number]; vertical: boolean; colors: [string, string] }): SVGTemplateResult {
  return svg`<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1=${from[0]} y1=${vertical ? from[1] : 0} x2=${to[0]} y2=${vertical ? to[1] : 0}><stop offset="0" stop-color=${colors[0]}></stop><stop offset="1" stop-color=${colors[1]}></stop></linearGradient></defs>`;
}

/** Paint of a link for `linkColor`; `source` keeps the colour of its source node. */
function getLinkStroke(linkColor: string, gradientId: string, [source, target]: [string, string]): string {
  if (linkColor === 'gradient') return `url(#${gradientId})`;
  if (linkColor === 'target') return target;
  return linkColor === 'neutral' ? 'var(--war-color-on-surface)' : source;
}

/** Inline style of a moving or unusual link. */
function getLinkEffects(isMoving: boolean, isUnusual: boolean): string {
  return `${isMoving ? 'stroke-dasharray:8 6;animation:war-sankey-flow 1.2s linear infinite;' : ''}${isUnusual ? 'filter:drop-shadow(0 0 3px var(--war-color-danger));' : ''}`;
}

/** The word written over an unusual link. */
function renderUnusualMark(x: number, y: number): SVGTemplateResult {
  return svg`<text aria-hidden="true" x=${x} y=${y - 4} text-anchor="middle" style="font-size:9px;fill:var(--war-color-danger)">unusual</text>`;
}

/** Sum of the flow that leaves the first column. */
function getTotalFlow(diagram: WarSankeyDiagram): number {
  const { shown } = getSankeyHost(diagram);
  return (
    shown
      .filter((l) => !shown.some((o) => o.target === l.source))
      .reduce((s, l) => s + l.value, 0) || 1
  );
}

/** The value or share written on a link. */
function renderLinkValue(diagram: WarSankeyDiagram, value: number, x: number, y: number): SVGTemplateResult {
  const host = getSankeyHost(diagram);
  return svg`<text part="link-label" aria-hidden="true" x=${x} y=${y} text-anchor="middle" dominant-baseline="central"
              style="font-size:${host.fontSize - 1}px;fill:var(--war-color-on-surface);paint-order:stroke;stroke:var(--war-color-surface);stroke-width:3px">${host.percent === 'total' ? host.formatPercent((value / getTotalFlow(diagram)) * 100, 0) : diagram.formatValue(value)}</text>`;
}

/** The target of a node, when its data gives one. */
function getNodeTarget(diagram: WarSankeyDiagram, key: string): number | null {
  return toNumber(getSankeyHost(diagram).names.get(key)?.target);
}

/** Value of a node in `compareData`. */
export function getCompareTotal(diagram: WarSankeyDiagram, key: string): number | undefined {
  const host = getSankeyHost(diagram);
  const data = diagram.compareData;
  if (!data) return undefined;
  if (host.compareCache?.data !== data) {
    const totals = new Map<string, number>();
    const flows = new Map<string, { in: number; out: number }>();
    for (const l of host.parse(data).links) {
      const s = flows.get(l.source) ?? { in: 0, out: 0 };
      const t = flows.get(l.target) ?? { in: 0, out: 0 };
      s.out += l.value;
      t.in += l.value;
      flows.set(l.source, s);
      flows.set(l.target, t);
    }
    for (const [k, v] of flows) totals.set(k, Math.max(v.in, v.out));
    host.compareCache = { data, totals };
  }
  return host.compareCache.totals.get(key);
}

/** The note beside a node and the target written over it. */
function renderNodeNotes(
  diagram: WarSankeyDiagram,
  key: string,
  box: { x: number; y: number; width: number; size: number; atStart: boolean; vertical: boolean },
): SVGTemplateResult {
  const { x, y, width, size, atStart, vertical } = box;
  const note = diagram.annotations?.find((a) => a.key === key);
  const target = getNodeTarget(diagram, key);
  return svg`
          ${note && !vertical ? svg`<text part="annotation" x=${atStart ? x - 6 : x + width + 6} y=${y + size + 10} text-anchor=${atStart ? 'end' : 'start'} style="font-size:${diagram.fontSize - 1}px;font-style:italic;fill:var(--war-color-on-surface)">${note.text}</text>` : ''}
          ${target !== null ? svg`<text aria-hidden="true" x=${x + width / 2} y=${y - 3} text-anchor="middle" style="font-size:9px;fill:var(--war-color-on-surface)">target ${diagram.formatValue(target)}</text>` : ''}`;
}

/** Border of a node, or the outline that tells whether it met its target. */
function getNodeOutline(diagram: WarSankeyDiagram, mark: WarChartMark): string {
  const target = getNodeTarget(diagram, mark.key);
  const border = diagram.borders ? 'stroke:var(--war-color-on-surface);stroke-width:1.5px;' : '';
  if (target === null) return border;
  return `${border}stroke:var(--war-color-${mark.value >= target ? 'success' : 'danger'});stroke-width:2px;`;
}

/** Outline, note and target text of a node. */
export function getNodeDecoration(
  diagram: WarSankeyDiagram,
  mark: WarChartMark,
  box: { x: number; y: number; width: number; size: number; atStart: boolean; vertical: boolean },
): { outline: string; notes: SVGTemplateResult } {
  const cursor = diagram.draggable ? 'cursor:ns-resize;' : '';
  return { outline: getNodeOutline(diagram, mark) + cursor, notes: renderNodeNotes(diagram, mark.key, box) };
}
