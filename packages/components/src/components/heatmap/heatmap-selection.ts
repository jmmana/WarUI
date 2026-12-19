import { svg, type SVGTemplateResult } from 'lit';
import { field } from '../chart-kit/chart-element.js';
import type { WarChartMark, WarChartTableData } from '../chart-kit/chart-types.js';
import type { WarHeatmapCellContext } from './heatmap-types.js';
import { clamp } from './heatmap-constants.js';
import type { HeatmapHost } from './heatmap-host.js';
import type { WarHeatmap } from './war-heatmap.js';

/** Executes setRange for WarHeatmap. */
export function setRange(host: HeatmapHost, range: [number, number] | null): void {
  host.valueRange = range;
  host.emit('range-change', { range });
}

/** Executes toggleGroup for WarHeatmap. */
export function toggleGroup(host: HeatmapHost, label: string): void {
  host.collapsedGroups = host.collapsedGroups.includes(label)
    ? host.collapsedGroups.filter((l) => l !== label)
    : [...host.collapsedGroups, label];
}

/** Executes selectRange for WarHeatmap. */
export function selectRange(host: HeatmapHost, from: string, to: string): void {
  const a = host.cells.get(from);
  const b = host.cells.get(to);
  if (!a || !b || host.selectionMode !== 'multiple') return;
  const within = (v: number, x: number, y: number) =>
    v >= Math.min(x, y) && v <= Math.max(x, y);
  host.setSelection(
    [...host.cells]
      .filter(
        ([, c]) =>
          within(c.row, a.row, b.row) && within(c.column, a.column, b.column),
      )
      .map(([key]) => key),
  );
}

/** Executes selectLine for WarHeatmap. */
export function selectLine(host: HeatmapHost, axis: 'row' | 'column', label: string): void {
  if (host.selectionMode !== 'multiple') return;
  const names = axis === 'row' ? host.grid.rows : host.grid.columns;
  host.setSelection(
    [...host.cells]
      .filter(([, c]) => names[c[axis]] === label)
      .map(([key]) => key),
  );
}

/** Executes drillDown for WarHeatmap. */
export function drillDown(host: HeatmapHost, key: string): boolean {
  const cell = host.cells.get(key);
  if (!host.detailData || !cell || host.detail_) return false;
  const records = host.detailData(
    host.grid.rows[cell.row]!,
    host.grid.columns[cell.column]!,
  );
  host.detail_ = { key, records };
  host.emit('drill', { path: [key] });
  return true;
}

/** Executes drillUp for WarHeatmap. */
export function drillUp(host: HeatmapHost): void {
  if (!host.detail_) return;
  host.detail_ = null;
  host.emit('drill', { path: [] });
}

/** Executes sonify for WarHeatmap. */
export function sonify(host: HeatmapHost, row: string): number[] {
  const y = host.grid.rows.indexOf(row);
  const [low, high] = host.getDomain();
  const tones = (host.grid.values[y] ?? []).map((v) =>
    v === null
      ? 0
      : Math.round(220 + clamp((v - low) / (high - low || 1)) * 660),
  );
  const Audio = globalThis.AudioContext;
  if (Audio) {
    const audio = new Audio();
    tones.forEach((tone, i) => {
      if (!tone) return;
      const osc = audio.createOscillator();
      osc.frequency.value = tone;
      osc.connect(audio.destination);
      osc.start(audio.currentTime + i * 0.18);
      osc.stop(audio.currentTime + i * 0.18 + 0.14);
    });
    setTimeout(() => void audio.close(), tones.length * 180 + 300);
  }
  return tones;
}

/** Executes getSummary for WarHeatmap. */
export function getSummary(host: HeatmapHost): string {
  const [low, high] = [host.numbers[0], host.numbers.at(-1)];
  if (low === undefined) return '';
  const at = (value: number) =>
    [...host.cells].find(([, c]) => c.value === value)![0];
  const empty = host.cells.size - host.numbers.length;
  return `${host.grid.rows.length} rows by ${host.grid.columns.length} columns. Highest ${host.formatValue(high!)} at ${at(high!)}; lowest ${host.formatValue(low)} at ${at(low)}. ${empty} cells without data.`;
}

/** Executes describe for WarHeatmap. */
export function describe(host: HeatmapHost, mark: WarChartMark): string {
  const cell = host.cells.get(mark.key)!;
  const row = host.grid.rows[cell.row]!;
  const column = host.grid.columns[cell.column]!;
  const category = field(mark.raw, 'category') as string | undefined;
  const value =
    category ??
    (cell.value === null ? 'no data' : host.formatValue(cell.value));
  const second = host.grid.second[cell.row]?.[cell.column];
  const rule = cell.value === null ? undefined : host.ruleOf(cell.value);
  const note = host.notes?.find((n) => n.row === row && n.column === column);
  return [
    `${row}, ${column}: ${value}`,
    second === undefined || second === null
      ? ''
      : `${host.secondaryField} ${host.formatValue(second)}`,
    rule?.label ?? '',
    host.isAnomaly(mark.key) ? 'unusual value' : '',
    note?.text ?? '',
  ]
    .filter(Boolean)
    .join(', ');
}

/** Executes tooltipContent for WarHeatmap. */
export function tooltipContent(host: HeatmapHost, mark: WarChartMark): unknown {
  if (host.tooltipTemplate) {
    const cell = host.cells.get(mark.key);
    if (cell)
      return host.tooltipTemplate({
        row: host.grid.rows[cell.row]!,
        column: host.grid.columns[cell.column]!,
        value: cell.value,
        text: host.describe(mark),
      });
  }
  return host.tooltipFormat ? host.tooltipFormat(mark) : host.describe(mark);
}

/** Executes getTableData for WarHeatmap. */
export function getTableData(host: HeatmapHost): WarChartTableData {
  const g = host.grid;
  return {
    header: [host.yTitle || host.text.item, ...g.columns],
    rows: g.rows.map((row, y) => ({
      key: row,
      datum: g.values[y],
      category: row,
      values: g.values[y]!,
    })),
  };
}

/** Executes activate for WarHeatmap. */
export function activate(host: HeatmapHost, mark: WarChartMark, extend = false): void {
  if (!host.emit('item-click', host.detail(mark), { cancelable: true }))
    return;
  if (!host.drillDown(mark.key)) host.select(mark.key, extend);
}

/** Executes walk for WarHeatmap. */
export function walk(host: HeatmapHost, event: KeyboardEvent): void {
  const key = (event.target as SVGElement).closest<SVGElement>('.mark')
    ?.dataset['key'];
  const cell = key === undefined ? undefined : host.cells.get(key);
  if (!cell || !key) return;
  const name = host.keymap?.[event.key] ?? event.key;
  const flip = host.direction === 'rtl' ? -1 : 1;
  const g = host.grid;
  let { row, column } = cell;
  if (name === 'ArrowRight') column += flip;
  else if (name === 'ArrowLeft') column -= flip;
  else if (name === 'ArrowDown') row += 1;
  else if (name === 'ArrowUp') row -= 1;
  else if (name === 'Home') column = 0;
  else if (name === 'End') column = g.columns.length - 1;
  else if (name === 'PageUp') row = 0;
  else if (name === 'PageDown') row = g.rows.length - 1;
  else return;
  event.preventDefault();
  event.stopPropagation();
  const next = `${g.rows[row]} · ${g.columns[column]}`;
  if (!host.cells.has(next)) return;
  if (event.shiftKey) {
    host.brushing ||= key;
    host.selectRange(host.brushing, next);
  } else host.brushing = '';
  host.focusItem(next);
}

/** Executes keyAt for WarHeatmap. */
export function keyAt(host: HeatmapHost, event: Event): string {
  return (
    (event.target as Element).closest?.<SVGElement>('.mark')?.dataset[
      'key'
    ] ?? ''
  );
}

/** Executes trimmed for WarHeatmap. */
export function trimmed(host: HeatmapHost, label: string, axis: 'x' | 'y'): string {
  const text = host.tickFormat?.(label, axis) ?? label;
  return text.length > host.labelLength
    ? `${text.slice(0, host.labelLength - 1)}…`
    : text;
}

/** Executes outline for WarHeatmap. */
export function outline(host: HeatmapHost, cell: WarHeatmapCellContext, scale: number,): SVGTemplateResult {
  const w = cell.width * scale;
  const h = cell.height * scale;
  const x = cell.x + (cell.width - w) / 2;
  const y = cell.y + (cell.height - h) / 2;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const custom = host.renderCell?.(cell);
  const path =
    custom ??
    (host.shape === 'diamond'
      ? `M${cx} ${y}L${x + w} ${cy}L${cx} ${y + h}L${x} ${cy}Z`
      : host.shape === 'hexagon'
        ? `M${x + w / 4} ${y}H${x + (w * 3) / 4}L${x + w} ${cy}L${x + (w * 3) / 4} ${y + h}H${x + w / 4}L${x} ${cy}Z`
        : '');
  if (path) return svg`<path class="shape" d=${path}></path>`;
  if (host.shape === 'circle')
    return svg`<circle class="shape" cx=${cx} cy=${cy} r=${Math.min(w, h) / 2}></circle>`;
  return svg`<rect class="shape" x=${x} y=${y} width=${w} height=${h} rx=${host.radius}></rect>`;
}
