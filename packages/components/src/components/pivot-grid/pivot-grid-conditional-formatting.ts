import { getCellKey, getMemberPathKey } from './pivot-engine.js';
import type { WarPivotGridResult } from './pivot-engine.js';
import { FORMAT_STATE_VERSION, migrateFormatState, stripFunctions, validateFormatState } from './pivot-format-state.js';
import type { WarPivotGridFormatState, WarPivotGridFormatStateResult } from './pivot-format-state.js';
import type { WarPivotGridCellKind, WarPivotGridFormatOverride } from './pivot-format.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { Col, RowItem } from './pivot-grid-row-columns.js';
import { evaluateRules } from './pivot-rules.js';
import type { PivotCellEffects, WarPivotGridConditionalRule, WarPivotGridRuleCell, WarPivotGridRuleStatus } from './pivot-rules.js';

/** Executes registerFormatPredicate for WarPivotGrid. */
export function syncRegisterFormatPredicate(host: PivotGridHost, id: string, fn: (cell: WarPivotGridRuleCell) => boolean,): void {
  host.predicates.set(id, fn);
  host.requestUpdate();
}

/** Collects one rule cell per visible value cell. */
function getRuleCells(host: PivotGridHost, rows: readonly RowItem[], cols: readonly Col[], result: WarPivotGridResult): WarPivotGridRuleCell[] {
  const cells: WarPivotGridRuleCell[] = [];
  const hasCols = host.columns.length > 0;
  for (const r of rows) {
    if (!r.line.values) continue;
    for (const c of cols) {
      const vi = host.valuesPlacement === 'rows' ? r.vi : c.vi;
      const key = getCellKey(r.node.path, c.node.path);
      const v = result.cells[key]?.[vi];
      const kind: WarPivotGridCellKind =
        r.kind === 'grand' || (hasCols && c.kind === 'grand')
          ? 'grandTotal'
          : r.kind === 'subtotal' || (hasCols && c.kind === 'subtotal')
            ? 'subtotal'
            : 'value';
      cells.push({
        key: `${getMemberPathKey(r.node.path)}\u0001${host.colKey(c)}\u0001${vi}`,
        rawValue: v,
        field: host.values[vi]?.id ?? host.values[vi]?.field ?? '',
        cellKind: kind,
        rowPath: r.node.path,
        columnPath: c.node.path,
        rowKey: getMemberPathKey(r.node.path),
        columnKey: host.colKey(c),
        level: r.node.path.length - 1,
      });
    }
  }
  return cells;
}

/** Executes computeEffects for WarPivotGrid. */
export function computeEffects(host: PivotGridHost, rows: readonly RowItem[], cols: readonly Col[], result: WarPivotGridResult,): ReturnType<typeof evaluateRules> | undefined {
  if (!host.conditionalRules.length) {
    host.effectsNow = new Map();
    host.ruleStatus = [];
    return undefined;
  }
  const cells = getRuleCells(host, rows, cols, result);
  const ids = new Set(host.values.map((v) => v.id ?? v.field));
  const out = evaluateRules(
    host.conditionalRules,
    cells,
    ids,
    host.statsCache,
  );
  host.effectsNow = out.effects;
  host.ruleStatus = out.status;
  const sig = JSON.stringify(
    out.status.map((x) => [x.id, x.active, x.matched]),
  );
  if (sig !== host.ruleSig) {
    host.ruleSig = sig;
    queueMicrotask(() =>
      host.emit('rule-evaluated', { rules: host.ruleStatus }),
    );
  }
  return out;
}

/** Executes getRuleStatus for WarPivotGrid. */
export function getRuleStatus(host: PivotGridHost): readonly WarPivotGridRuleStatus[] {
  return host.ruleStatus;
}

/** Executes reorderRules for WarPivotGrid. */
export function handleReorderRules(host: PivotGridHost, ids: readonly string[]): void {
  const by = new Map(
    host.conditionalRules.map((r, i) => [r.id ?? `rule-${i}`, r]),
  );
  const first = ids
    .map((id) => by.get(id))
    .filter((r): r is WarPivotGridConditionalRule => !!r);
  const rest = host.conditionalRules.filter((r) => !first.includes(r));
  host.conditionalRules = [...first, ...rest].map((r, i) => ({
    ...r,
    priority: first.length + rest.length - i,
  }));
}

/** Executes paintRules for WarPivotGrid. */
export function handlePaintRules(host: PivotGridHost): void {
  const tds =
    host.shadowRoot?.querySelectorAll<HTMLElement>('tbody td') ?? [];
  for (const td of tds) {
    const key = td.dataset['cf'];
    const fx = key ? host.effectsNow.get(key) : undefined;
    if (!fx) {
      if (td.hasAttribute('style')) td.removeAttribute('style');
      continue;
    }
    td.removeAttribute('style');
    for (const [k, v] of Object.entries(fx.style))
      td.style.setProperty(
        k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`),
        v,
      );
    if (fx.bar) {
      const b = fx.bar;
      td.style.setProperty('--war-pivot-bar-start', `${b.start}%`);
      td.style.setProperty('--war-pivot-bar-size', `${b.size}%`);
      td.style.setProperty('--war-pivot-bar-color', b.color);
      td.dataset['barFill'] = b.fill;
      td.dataset['barDir'] =
        b.rtl === 'context' ? 'context' : b.rtl ? 'rtl' : 'ltr';
    }
  }
}

/** Executes patternClass for WarPivotGrid. */
export function handlePatternClass(host: PivotGridHost, fx: PivotCellEffects | undefined): string {
  if (!fx || !host.conditionalA11y?.enabled || !host.conditionalA11y.patterns)
    return '';
  const id = fx.ruleIds[0];
  const i = host.conditionalRules.findIndex(
    (r, k) => (r.id ?? `rule-${k}`) === id,
  );
  return `cf-pattern-${Math.max(0, i) % 4}`;
}

/** Executes cellClasses for WarPivotGrid. */
export function handleCellClasses(host: PivotGridHost, kind: WarPivotGridCellKind, state: string, vi: number,): string {
  const ed = host.values[vi]?.emptyCellDisplay ?? host.emptyCellDisplay;
  return [
    kind === 'subtotal' ? host.totalCellClass : undefined,
    kind === 'grandTotal' ? host.grandTotalCellClass : undefined,
    state === 'no-data' || state === 'empty' ? ed?.className : undefined,
  ]
    .filter(Boolean)
    .join(' ');
}

/** Executes invalidateFormatting for WarPivotGrid. */
export function handleInvalidateFormatting(host: PivotGridHost): void {
  host.formatCache.clear();
  host.statsCache.clear();
  host.requestUpdate();
}

/** Executes getFormattingStats for WarPivotGrid. */
export function getFormattingStats(host: PivotGridHost): { constructed: number; hits: number; formatted: number; } {
  return { ...host.formatCache.stats };
}

/** Executes emitFormattingStats for WarPivotGrid. */
export function emitFormattingStats(host: PivotGridHost): void {
  if (!host.formatting?.diagnostics) return;
  const st = host.getFormattingStats();
  const sig = JSON.stringify(st);
  if (sig === host.statsSig) return;
  host.statsSig = sig;
  host.emit('formatting-stats', {
    ...st,
    statsComputed: host.lastStatsComputed,
  });
}

/** Executes getFormatState for WarPivotGrid. */
export function getFormatState(host: PivotGridHost): WarPivotGridFormatState {
  return stripFunctions({
    version: FORMAT_STATE_VERSION,
    locale: host.locale,
    defaultFormat: host.defaultFormat,
    emptyCellDisplay: host.emptyCellDisplay,
    valueFormats: Object.fromEntries(
      host.values.map((v) => [
        v.id ?? v.field,
        {
          format: v.format,
          totalFormat: v.totalFormat,
          grandTotalFormat: v.grandTotalFormat,
          emptyCellDisplay: v.emptyCellDisplay,
        },
      ]),
    ),
    formatOverrides: host.formatOverrides,
    conditionalRules: host.conditionalRules,
  });
}

/** Executes setFormatState for WarPivotGrid. */
export function setFormatState(host: PivotGridHost, state: unknown): WarPivotGridFormatStateResult {
  const migrated = migrateFormatState(state);
  const res = validateFormatState(migrated, new Set(host.predicates.keys()));
  if (!res.ok) {
    host.emit('format-state-error', { errors: res.errors });
    return res;
  }
  const s = migrated as WarPivotGridFormatState;
  const resolve = <T extends { predicateId?: string; predicate?: unknown }>(
    o: T,
  ): T => {
    const fn = o.predicateId ? host.predicates.get(o.predicateId) : undefined;
    return fn ? { ...o, predicate: fn } : o;
  };
  host.locale = s.locale;
  host.defaultFormat = s.defaultFormat;
  host.emptyCellDisplay = s.emptyCellDisplay;
  host.values = host.values.map((v) => ({
    ...v,
    ...((s.valueFormats ?? {})[v.id ?? v.field] ?? {}),
  }));
  host.formatOverrides = (
    (s.formatOverrides ?? []) as WarPivotGridFormatOverride[]
  ).map((o) => ({
    ...o,
    match: resolve(o.match as never),
  }));
  host.conditionalRules = (
    (s.conditionalRules ?? []) as WarPivotGridConditionalRule[]
  ).map(resolve);
  return res;
}

/** Executes saveFormatState for WarPivotGrid. */
export function handleSaveFormatState(host: PivotGridHost): void {
  const fp = host.formatPersistence;
  if (!fp?.adapter || !fp.autoSave) return;
  const json = JSON.stringify(host.getFormatState());
  if (json === host.savedFormat) return;
  host.savedFormat = json;
  void fp.adapter.setItem(fp.key ?? 'war-pivot-grid:format', json);
  host.emit('format-state-change', { state: JSON.parse(json) as unknown });
}

/** Executes loadFormatState for WarPivotGrid. */
export async function loadFormatState(host: PivotGridHost): Promise<WarPivotGridFormatStateResult | undefined> {
  const fp = host.formatPersistence;
  if (!fp?.adapter) return undefined;
  const raw = await fp.adapter.getItem(fp.key ?? 'war-pivot-grid:format');
  if (!raw) return undefined;
  try {
    return host.setFormatState(JSON.parse(raw));
  } catch {
    return {
      ok: false,
      errors: [{ path: '', message: 'saved state is not JSON' }],
      unresolved: [],
    };
  }
}
