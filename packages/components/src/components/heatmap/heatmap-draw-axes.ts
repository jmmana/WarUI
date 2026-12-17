import type { WarHeatmapGrid } from './heatmap-data.js';
import { html, nothing, svg, type SVGTemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { field, type ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import type { WarHeatmapCellContext } from './heatmap-types.js';
import { mix, clamp } from './heatmap-constants.js';
import type { HeatmapHost } from './heatmap-host.js';
import type { WarHeatmap } from './war-heatmap.js';


import type { HeatmapDrawGeom } from './heatmap-draw-cells.js';

/** Builds the clickable row/column axis header SVG helper for the heatmap. */
function createAxisHeaderRenderer(host: HeatmapHost, g: WarHeatmapGrid, w: number) {
  const longest = host.labelRotation
    ? 2
    : Math.max(...g.columns.map((c) => host.trimmed(c, 'x').length), 1);
  const every =
    host.labelEvery ||
    Math.max(1, Math.ceil((longest * 6.5 + 4) / Math.max(w, 1)));
  const header = (
    axis: 'row' | 'column',
    name: string,
    x: number,
    y: number,
    anchor: string,
    turn = 0,
  ) => {
    const clickable = host.headerSelect || host.reorderable;
    return svg`<text part="axis" x=${x} y=${y} text-anchor=${anchor} dominant-baseline="central"
      transform=${turn ? `rotate(${turn} ${x} ${y})` : nothing}
      data-line=${name}
      tabindex=${clickable ? 0 : nothing}
      role=${clickable ? 'button' : nothing}
      style=${clickable ? 'cursor:pointer' : ''}
      @click=${(e: Event) => {
        e.stopPropagation();
        if (host.headerSelect) host.selectLine(axis, name);
      }}
      @keydown=${(e: KeyboardEvent) => {
        if (!clickable) return;
        const at = g.rows.indexOf(name);
        if (host.reorderable && axis === 'row' && e.altKey) {
          if (e.key === 'ArrowUp') host.moveRow(name, at - 1);
          if (e.key === 'ArrowDown') host.moveRow(name, at + 1);
        } else if (e.key === 'Enter') host.selectLine(axis, name);
      }}
      @pointerdown=${() => {
        if (host.reorderable && axis === 'row') host.dragged = name;
      }}
      @pointerup=${() => {
        if (host.dragged && host.dragged !== name && axis === 'row')
          host.moveRow(host.dragged, g.rows.indexOf(name));
        host.dragged = '';
      }}
    ><title>${name}</title>${host.trimmed(name, axis === 'row' ? 'y' : 'x')}</text>`;
  };
  return { every, header };
}

/** Renders row and column axis labels for the heatmap grid. */
export function renderHeatmapAxes(host: HeatmapHost, geom: HeatmapDrawGeom, box: ChartBox, out: SVGTemplateResult[]): void {
  const { g, rtl, left, top, bottom, atEnd, x0, width, height, w, h, colX, rowY, inX, inY } = geom;
  const { every, header } = createAxisHeaderRenderer(host, g, w);
  if (host.yAxis !== 'none')
    g.rows.forEach((name, i) => {
      if (inY(i) && (h >= 11 || i % Math.ceil(11 / h) === 0))
        out.push(
          header(
            'row',
            name,
            atEnd ? box.width - left + 6 : left - 6,
            rowY(i) + h / 2,
            atEnd !== rtl ? 'start' : 'end',
          ),
        );
    });
  if (host.xAxis !== 'none') {
    const y =
      host.xAxis === 'top'
        ? top - (host.marginals ? 38 : 10)
        : top + Math.min(height, h * g.rows.length) + 10;
    g.columns.forEach((name, i) => {
      if (inX(i) && i % every === 0)
        out.push(
          header(
            'column',
            name,
            colX(i) + w / 2,
            y,
            host.labelRotation
              ? host.xAxis === 'top'
                ? 'start'
                : 'end'
              : 'middle',
            host.labelRotation ? -host.labelRotation : 0,
          ),
        );
    });
  }
}

/** Renders cluster dendrogram lines and axis titles for the heatmap. */
function renderHeatmapDendrogramAndTitles(host: HeatmapHost, geom: HeatmapDrawGeom, box: ChartBox, out: SVGTemplateResult[]): void {
  const { g, left, top, bottom, dendro, side, atEnd, x0, width, height, h, rowY } = geom;
  if (host.merges.length) {
    const max = Math.max(...host.merges.map((m) => m.distance), 1e-9);
    const from = atEnd ? dendro : box.width - dendro;
    const dir = atEnd ? -1 : 1;
    const nodes = new Map<number, [number, number]>(
      host.leaves.map((leaf, i) => [leaf, [from, rowY(i) + h / 2]]),
    );
    host.merges.forEach((m, i) => {
      const a = nodes.get(m.a)!;
      const b = nodes.get(m.b)!;
      const x = from + dir * (m.distance / max) * (dendro - 4);
      nodes.set(g.rows.length + i, [x, (a[1] + b[1]) / 2]);
      out.push(
        svg`<path part="dendrogram" aria-hidden="true" d="M${a[0]} ${a[1]}H${x}V${b[1]}H${b[0]}" style="fill:none;stroke:var(--war-color-on-surface)"></path>`,
      );
    });
  }
  if (host.xTitle)
    out.push(
      svg`<text part="axis-title" x=${x0 + width / 2} y=${box.height - 7} text-anchor="middle" style="font-weight:600">${host.xTitle}</text>`,
    );
  if (host.yTitle)
    out.push(
      svg`<text part="axis-title" transform="rotate(-90 ${atEnd ? box.width - 9 : 9} ${top + height / 2})" x=${atEnd ? box.width - 9 : 9} y=${top + height / 2} text-anchor="middle" dominant-baseline="central" style="font-weight:600">${host.yTitle}</text>`,
    );
}

/** Renders column group brackets, marginal bars, dendrogram, and axis titles. */
export function renderHeatmapOverlays(host: HeatmapHost, geom: HeatmapDrawGeom, box: ChartBox, out: SVGTemplateResult[]): void {
  const { g, left, top, bottom, dendro, side, atEnd, x0, width, height, w, h, colX, rowY, inX, inY } = geom;
  for (const group of host.columnGroups ?? []) {
    const collapsed = host.collapsedGroups.includes(group.label);
    const at = (collapsed ? [group.label] : group.members)
      .map((m) => g.columns.indexOf(m))
      .filter((i) => i >= 0);
    if (!at.length) continue;
    const from = Math.min(...at.map(colX));
    const to = Math.max(...at.map(colX)) + w;
    out.push(
      svg`<g part="group" role="button" tabindex="0" aria-expanded=${String(!collapsed)} style="cursor:pointer"
        @click=${() => host.toggleGroup(group.label)}
        @keydown=${(e: KeyboardEvent) => e.key === 'Enter' && host.toggleGroup(group.label)}>
        <path d="M${from + 2} 16H${to - 2}" style="stroke:var(--war-color-on-surface)"></path>
        <text x=${(from + to) / 2} y="8" text-anchor="middle" dominant-baseline="central">${collapsed ? '▸' : '▾'} ${group.label}</text></g>`,
    );
  }
  if (host.marginals) {
    const sum = (line: (number | null)[]) =>
      line.reduce<number>((s, v) => s + (v ?? 0), 0);
    const rows = g.values.map(sum);
    const columns = g.columns.map((_, i) => sum(g.values.map((r) => r[i]!)));
    const mr = Math.max(...rows.map(Math.abs), 1e-9);
    const mc = Math.max(...columns.map(Math.abs), 1e-9);
    const edge = atEnd ? 2 : x0 + width + 2;
    rows.forEach((v, i) =>
      out.push(
        svg`<rect part="marginal" x=${edge} y=${rowY(i) + 1} width=${(Math.abs(v) / mr) * 36} height=${Math.max(1, h - 2)} style="fill:var(--war-color-secondary)"><title>${g.rows[i]} total ${host.formatValue(v)}</title></rect>`,
      ),
    );
    columns.forEach((v, i) => {
      const size = (Math.abs(v) / mc) * 24;
      out.push(
        svg`<rect part="marginal" x=${colX(i) + 1} y=${top - 2 - size} width=${Math.max(1, w - 2)} height=${size} style="fill:var(--war-color-secondary)"><title>${g.columns[i]} total ${host.formatValue(v)}</title></rect>`,
      );
    });
  }
  renderHeatmapDendrogramAndTitles(host, geom, box, out);
}
