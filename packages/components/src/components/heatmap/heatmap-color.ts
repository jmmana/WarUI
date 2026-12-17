import { field } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { THEME_OPTIONS, parseTheme, serializeTheme } from './heatmap-theme.js';
import type { WarHeatmapLine, WarHeatmapRule } from './heatmap-types.js';
import { palettes, mix, clamp } from './heatmap-constants.js';
import type { HeatmapHost } from './heatmap-host.js';
import type { WarHeatmap } from './war-heatmap.js';

/** Computes colorStops for WarHeatmap. */
export function colorStops(host: HeatmapHost): { offset: number; color: string }[] {
  let list = host.stops ?? palettes[host.palette];
  if (!host.stops && host.midpoint !== undefined)
    list = [
      'var(--war-color-danger)',
      'var(--war-color-surface)',
      'var(--war-color-primary)',
    ];
  const stops = list.map((s, i) =>
    typeof s === 'string'
      ? { offset: i / (list.length - 1 || 1), color: s }
      : s,
  );
  if (!host.stops) {
    stops[0]!.color = `var(--war-heatmap-low, ${stops[0]!.color})`;
    const last = stops.at(-1)!;
    last.color = `var(--war-heatmap-high, ${last.color})`;
  }
  return stops;
}

/** Executes getDomain for WarHeatmap. */
export function getDomain(host: HeatmapHost): [number, number] {
  if (host.domain) return host.domain;
  if (host.variant === 'correlation') return [-1, 1];
  const n = host.numbers;
  if (!n.length) return [0, 1];
  const cut = Math.floor((n.length * host.trim) / 100);
  return [n[cut]!, n[n.length - 1 - cut]!];
}

/** Executes position for WarHeatmap. */
export function position(host: HeatmapHost, value: number, low: number, high: number): number {
  if (host.midpoint !== undefined) {
    const reach = Math.max(high - host.midpoint, host.midpoint - low) || 1;
    return clamp(0.5 + (value - host.midpoint) / reach / 2);
  }
  let t: number;
  if (host.classes && host.classing === 'quantile') {
    const below = host.numbers.filter((n) => n < value).length;
    t = below / (host.numbers.length || 1);
  } else if (host.scale === 'log') {
    const log = (v: number) => Math.log1p(Math.max(0, v - low));
    t = log(value) / (log(high) || 1);
  } else {
    t = (value - low) / (high - low || 1);
    if (host.scale === 'power') t = clamp(t) ** host.exponent;
  }
  t = clamp(t);
  return host.classes
    ? Math.min(host.classes - 1, Math.floor(t * host.classes)) /
        (host.classes - 1 || 1)
    : t;
}

/** Executes ramp for WarHeatmap. */
export function ramp(host: HeatmapHost, t: number): string {
  const stops = host.colorStops;
  const at = host.reverse ? 1 - t : t;
  const next = stops.findIndex((s) => s.offset >= at);
  if (next <= 0) return stops[next === 0 ? 0 : stops.length - 1]!.color;
  const a = stops[next - 1]!;
  const b = stops[next]!;
  return mix(a.color, b.color, (at - a.offset) / (b.offset - a.offset || 1));
}

/** Executes colorValue for WarHeatmap. */
export function colorValue(host: HeatmapHost, key: string): [number, number, number] {
  const cell = host.cells.get(key)!;
  const value = cell.value!;
  if (host.normalizeBy === 'none') return [value, ...host.getDomain()];
  const line =
    host.normalizeBy === 'row'
      ? host.grid.values[cell.row]!
      : host.grid.values.map((r) => r[cell.column]!);
  const numbers = line.filter((v): v is number => v !== null);
  return [value, Math.min(...numbers), Math.max(...numbers)];
}

/** Executes colorOf for WarHeatmap. */
export function colorOf(host: HeatmapHost, mark: WarChartMark): string {
  const category = field(mark.raw, 'category') as string | undefined;
  if (host.categoryColors)
    return (
      host.categoryColors[category ?? ''] ?? 'var(--war-color-secondary)'
    );
  if (Number.isNaN(mark.value)) return 'var(--war-color-surface)';
  const threshold = [...(host.thresholds ?? [])]
    .sort((a, b) => b.from - a.from)
    .find((t) => mark.value >= t.from);
  if (threshold) return threshold.color;
  const rule = host.ruleOf(mark.value);
  return (
    rule?.color ?? host.ramp(host.position(...host.colorValue(mark.key)))
  );
}

/** Executes ruleOf for WarHeatmap. */
export function ruleOf(host: HeatmapHost, value: number): WarHeatmapRule | undefined {
  return host.rules?.find(
    (r) => value >= (r.min ?? -Infinity) && value <= (r.max ?? Infinity),
  );
}

/** Executes isAnomaly for WarHeatmap. */
export function isAnomaly(host: HeatmapHost, key: string): boolean {
  const value = host.cells.get(key)?.value;
  const n = host.numbers;
  if (!host.anomaly || value === undefined || value === null) return false;
  const mean = n.reduce((s, v) => s + v, 0) / n.length;
  const spread = Math.sqrt(
    n.reduce((s, v) => s + (v - mean) ** 2, 0) / n.length,
  );
  return Math.abs(value - mean) > host.anomaly * (spread || 1);
}

/** Executes getWarnings for WarHeatmap. */
export function getWarnings(host: HeatmapHost): string[] {
  return [...host.grid.warnings];
}

/** Executes updateCells for WarHeatmap. */
export function updateCells(host: HeatmapHost, cells: { row: string; column: string; value: number | null }[],): void {
  const next = new Map(host.overrides);
  for (const c of cells) next.set(`${c.row} · ${c.column}`, c.value);
  host.overrides = next;
}

/** Executes appendColumn for WarHeatmap. */
export function appendColumn(host: HeatmapHost, column: string, values: (number | null)[]): void {
  if (host.paused) return;
  const size = host.windowSize || Infinity;
  host.columns = [...(host.columns ?? host.grid.columns), column].slice(
    -size,
  );
  host.data = (host.data as unknown[][]).map((row, i) =>
    [...row, values[i] ?? null].slice(-size),
  );
}

/** Executes moveRow for WarHeatmap. */
export function moveRow(host: HeatmapHost, row: string, to: number): void {
  const order = host.grid.rows.filter((r) => r !== row);
  order.splice(Math.max(0, Math.min(order.length, to)), 0, row);
  host.sortRows = 'none';
  host.rowOrder = order;
  host.emit('sort-change', { rows: order });
}

/** Executes sortBy for WarHeatmap. */
export function sortBy(host: HeatmapHost, axis: 'rows' | 'columns', how: WarHeatmapLine): void {
  if (axis === 'rows') host.sortRows = how;
  else host.sortColumns = how;
  host.rowOrder = undefined;
  host.emit('sort-change', { axis, by: how });
}

/** Executes cssColor for WarHeatmap. */
export function cssColor(host: HeatmapHost, value: string): string {
  let found = host.colorCache.get(value);
  if (found) return found;
  const probe = host.ownerDocument.createElement('span');
  probe.style.setProperty('color', value);
  host.renderRoot.append(probe);
  found = getComputedStyle(probe).color || 'transparent';
  probe.remove();
  host.colorCache.set(value, found);
  return found;
}

/** Executes exportTheme for WarHeatmap. */
export function exportTheme(host: HeatmapHost): string {
  const options: Record<string, unknown> = {};
  for (const key of Object.keys(THEME_OPTIONS))
    options[key] = (host as unknown as Record<string, unknown>)[key];
  const tokens: Record<string, string> = {};
  for (let i = 0; i < host.style.length; i++) {
    const name = host.style.item(i);
    if (name.startsWith('--war-'))
      tokens[name] = host.style.getPropertyValue(name);
  }
  return serializeTheme(options, tokens);
}

/** Executes importTheme for WarHeatmap. */
export function importTheme(host: HeatmapHost, text: string): { ok: boolean; error?: string } {
  const parsed = parseTheme(text);
  if (!parsed.ok) {
    host.say(parsed.error);
    host.emit('theme-error', { message: parsed.error });
    return { ok: false, error: parsed.error };
  }
  Object.assign(host, parsed.theme.options);
  for (const [name, value] of Object.entries(parsed.theme.tokens))
    host.style.setProperty(name, value);
  return { ok: true };
}
