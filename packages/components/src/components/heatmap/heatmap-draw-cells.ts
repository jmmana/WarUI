import type { WarHeatmapGrid } from './heatmap-data.js';
import { html, nothing, svg, type SVGTemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { field, type ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import type { WarHeatmapCellContext } from './heatmap-types.js';
import { mix, clamp } from './heatmap-constants.js';
import type { HeatmapHost } from './heatmap-host.js';
import type { WarHeatmap } from './war-heatmap.js';


export interface HeatmapDrawGeom {
  g: WarHeatmapGrid; rtl: boolean; left: number; top: number; bottom: number;
  dendro: number; side: number; atEnd: boolean; x0: number; width: number; height: number;
  w: number; h: number; maxX: number; maxY: number; dx: number; dy: number;
  colX: (i: number) => number; rowY: (i: number) => number;
  inX: (i: number) => boolean; inY: (i: number) => boolean;
}

/** Computes heatmap viewport geometry, cell dimensions, scroll offsets, and projection helpers. */
export function computeHeatmapGeom(host: HeatmapHost, box: ChartBox): HeatmapDrawGeom {
  const g = host.grid;
  const rtl = host.direction === 'rtl';
  const left = host.yAxis === 'none' ? 2 : 72 + (host.yTitle ? 16 : 0);
  const top =
    (host.xAxis === 'top' ? (host.labelRotation ? 56 : 20) : 2) +
    (host.columnGroups ? 20 : 0) +
    (host.marginals ? 28 : 0);
  const bottom =
    (host.xAxis === 'bottom' ? (host.labelRotation ? 56 : 20) : 2) +
    (host.xTitle ? 16 : 0);
  const dendro = host.cluster ? 40 : 0;
  const side = (host.marginals ? 40 : 0) + dendro;
  const atEnd = (host.yAxis === 'end') !== rtl;
  const x0 = atEnd ? side + 2 : left;
  const width = box.width - left - side - 2;
  const height = box.height - top - bottom;
  let w = host.cellSize || width / (g.columns.length || 1);
  let h = host.cellSize || height / (g.rows.length || 1);
  if (host.square) w = h = Math.min(w, h);
  w *= host.zoom;
  h *= host.zoom;
  const maxX = Math.max(0, w * g.columns.length - width);
  const maxY = Math.max(0, h * g.rows.length - height);
  const dx = Math.min(maxX, Math.max(0, host.scrollX));
  const dy = Math.min(maxY, Math.max(0, host.scrollY));
  const colX = (i: number) =>
    x0 + (rtl ? g.columns.length - 1 - i : i) * w - (rtl ? -dx : dx);
  const rowY = (i: number) => top + i * h - dy;
  const inX = (i: number) =>
    colX(i) + w > x0 - 0.5 && colX(i) < x0 + width + 0.5;
  const inY = (i: number) =>
    rowY(i) + h > top - 0.5 && rowY(i) < top + height + 0.5;
  return { g, rtl, left, top, bottom, dendro, side, atEnd, x0, width, height, w, h, maxX, maxY, dx, dy, colX, rowY, inX, inY };
}

/** Renders tile placeholder rects when tiled heatmap rendering is active. */
export function renderHeatmapTiles(host: HeatmapHost, geom: HeatmapDrawGeom): SVGTemplateResult[] {
  const { x0, top, width, height, w, h, dx, dy, g, colX, rowY, inX, inY } = geom;
  const out: SVGTemplateResult[] = [];
  if (host.tiles) {
    const rowsSeen = g.rows.map((_, i) => i).filter(inY);
    const columnsSeen = g.columns.map((_, i) => i).filter(inX);
    if (rowsSeen.length && columnsSeen.length)
      host.watchTiles(
        [rowsSeen[0]!, rowsSeen.at(-1)!],
        [columnsSeen[0]!, columnsSeen.at(-1)!],
      );
  }
  host.useCanvas =
    host.renderer === 'canvas' ||
    (host.renderer === 'auto' &&
      g.rows.length * g.columns.length > host.autoThreshold);
  host.useCanvas &&=
    host.shape === 'rect' && !host.patterns && !host.gradient;
  host.paint = [];
  host.paintBox = { x: x0, y: top, width, height };
  return out;
}

/** Computes fill, label, contrast, split, and note indicators for one heatmap cell. */
function computeCellLabelAndFill(host: HeatmapHost, mark: WarChartMark, index: number, cell: { row: number; column: number; value: number | null }, context: WarHeatmapCellContext, second: number | null | undefined, missing: boolean, opacity: number) {
    const fill = missing
      ? host.noData === 'pattern'
        ? `url(#${host.uid}-none)`
        : 'transparent'
      : host.patterns || host.gradient
        ? host.fill(mark, index)
        : mark.color;
    let paintedFill = fill;
    if (host.useCanvas && !missing && !host.sizeCells) {
      host.paint.push({
        x: context.x,
        y: context.y,
        width: context.width,
        height: context.height,
        fill,
        opacity,
      });
      paintedFill = 'transparent';
    }
    const t =
      cell.value === null ? 0 : host.position(...host.colorValue(mark.key));
    const dark = (host.reverse ? 1 - t : t) > 0.55;
    const icon = host.cellIcon?.(cell.value, context.row, context.column);
    const label =
      second !== undefined &&
      second !== null &&
      host.secondaryEncoding === 'label'
        ? `${host.formatValue(cell.value ?? NaN)} / ${host.formatValue(second)}`
        : cell.value === null
          ? ''
          : host.formatValue(cell.value);
    const showLabel =
      (host.showValues ||
        (host.secondaryEncoding === 'label' && second !== undefined)) &&
      Math.min(context.width, context.height) >= host.labelMinSize;
    const split =
      host.secondaryEncoding === 'split' &&
      second !== undefined &&
      second !== null;
    const note = host.notes?.some(
      (n) => n.row === context.row && n.column === context.column,
    );
  return { paintedFill, dark, icon, label, showLabel, split, note };
}

/** Computes visual encoding properties for one visible heatmap cell. */
function computeCellVisuals(host: HeatmapHost, mark: WarChartMark, index: number, geom: HeatmapDrawGeom, focus: { row: number; column: number } | undefined, gapY: number, secondMax: number, low: number, high: number) {
  const { g, w, h, colX, rowY, inX, inY } = geom;
    const cell = host.cells.get(mark.key)!;
    // Cells outside the viewport are not created.
    if (!inX(cell.column) || !inY(cell.row)) return null;
    if (cell.value === null && host.noData === 'hide') return null;
    host.visibleCells++;
    const context: WarHeatmapCellContext = {
      row: g.rows[cell.row]!,
      column: g.columns[cell.column]!,
      value: cell.value,
      x: colX(cell.column) + host.gap / 2,
      y: rowY(cell.row) + gapY / 2,
      width: Math.max(0.5, w - host.gap),
      height: Math.max(0.5, h - gapY),
    };
    const second = g.second[cell.row]?.[cell.column];
    let scale = 1;
    if (host.sizeCells && cell.value !== null)
      scale =
        0.25 +
        0.75 * Math.sqrt(clamp((cell.value - low) / (high - low || 1)));
    if (second !== undefined && second !== null)
      if (host.secondaryEncoding === 'size')
        scale = 0.25 + 0.75 * Math.sqrt(Math.abs(second) / secondMax);
    const missing = cell.value === null && !field(mark.raw, 'category');
    const range = host.valueRange;
    const outside =
      range &&
      (cell.value === null || cell.value < range[0] || cell.value > range[1]);
    const away =
      focus && focus.row !== cell.row && focus.column !== cell.column;
    const rule = cell.value === null ? undefined : host.ruleOf(cell.value);
    const strong = rule?.outline || host.isAnomaly(mark.key);
    const opacity =
      outside || away
        ? 0.2
        : second !== undefined &&
            second !== null &&
            host.secondaryEncoding === 'opacity'
          ? 0.2 + 0.8 * (Math.abs(second) / secondMax)
          : host.backgroundImage
            ? host.overlayOpacity
            : 1;
  const rest = computeCellLabelAndFill(host, mark, index, cell, context, second, missing, opacity);
  return { context, second, scale, missing, strong, opacity, ...rest };
}

/** Renders all visible heatmap cells into SVG elements. */
export function renderHeatmapCells(host: HeatmapHost, marks: WarChartMark[], geom: HeatmapDrawGeom): SVGTemplateResult[] {
  const { g } = geom;
  const cells: SVGTemplateResult[] = [];
  const focus = host.crosshair ? host.cells.get(host.active) : undefined;
  const gapY = host.gapY ?? host.gap;
  const secondMax = Math.max(1, ...g.second.flat().filter((v): v is number => v !== null).map(Math.abs));
  const [low, high] = host.getDomain();
  host.visibleCells = 0;
  marks.forEach((mark, index) => {
    const v = computeCellVisuals(host, mark, index, geom, focus, gapY, secondMax, low, high);
    if (!v) return;
    const { context, second, scale, missing, strong, opacity, paintedFill, dark, icon, label, showLabel, split, note } = v;
    cells.push(
      svg`<g style=${styleMap({ opacity: String(opacity) })}>${host.mark(
        mark,
        index,
        svg`<g style="fill:${paintedFill};stroke:${strong ? 'var(--war-color-on-surface)' : host.borderWidth || missing ? 'var(--war-color-border)' : 'none'};stroke-width:${strong ? 3 : host.borderWidth || 1}">${host.outline(context, split ? 1 : scale)}</g>
          ${split ? svg`<path part="split" d="M${context.x + context.width} ${context.y}V${context.y + context.height}H${context.x}Z" style="fill:${mix('var(--war-color-surface)', 'var(--war-color-danger)', Math.abs(second!) / secondMax)}"></path>` : ''}
          ${
            showLabel || icon
              ? svg`<text part="cell-label" aria-hidden="true" x=${context.x + context.width / 2} y=${context.y + context.height / 2} text-anchor="middle" dominant-baseline="central"
                  style="fill:${dark ? 'var(--war-color-surface)' : 'var(--war-color-on-surface)'}">${icon ?? ''}${showLabel ? label : ''}</text>`
              : ''
          }
          ${note ? svg`<circle part="note" cx=${context.x + context.width - 4} cy=${context.y + 4} r="3" style="fill:var(--war-color-on-surface);stroke:var(--war-color-surface)"></circle>` : ''}`,
      )}</g>`,
    );
  });
  return cells;
}
