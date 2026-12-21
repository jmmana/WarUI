import type { WarPivotGridA11yHost } from './pivot-a11-dom.js';
import { getContrastIssues, getPivotA11yViolations, getThemeContrastPairs } from './pivot-a11.js';
import type { WarPivotGridA11yViolation, WarPivotGridAriaSnapshot, WarPivotGridCellHeaders, WarPivotGridContrastIssue, WarPivotGridContrastPair } from './pivot-a11.js';
import { getMemberPathKey } from './pivot-engine.js';
import type { PivotAxisNode, WarPivotGridResult } from './pivot-engine.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { Col } from './pivot-grid-row-columns.js';
import type { PivotCellEffects } from './pivot-rules.js';

/** Executes sortAria for WarPivotGrid. */
export function handleSortAria(host: PivotGridHost, c: Col, result: WarPivotGridResult,): 'ascending' | 'descending' | undefined {
  const field = host.rows[0];
  const cfg = field ? host.filterModel.getSort(field) : undefined;
  if (!cfg || cfg.mode !== 'value' || cfg.measure !== result.values[c.vi]?.id)
    return undefined;
  const path = c.kind === 'grand' ? [] : c.node.path;
  if ((cfg.columnPath ?? []).join('\u0001') !== path.join('\u0001'))
    return undefined;
  return cfg.order === 'desc' ? 'descending' : 'ascending';
}

/** Executes a11yRows for WarPivotGrid. */
export function handleA11yRows(host: PivotGridHost): { kind: 'leaf' | 'subtotal' | 'grand'; node: PivotAxisNode; expanded: boolean; loading: boolean; }[] {
  const bottom = host.rowSubtotals === 'bottom';
  return host.rowItems().map((r) => ({
    kind:
      r.kind === 'grand'
        ? 'grand'
        : r.kind === 'subtotal' && bottom
          ? 'subtotal'
          : 'leaf',
    node: r.node,
    expanded: r.kind !== 'grand' && host.isExpanded('rows', r.node.path),
    loading: host.lazyLoading.has(getMemberPathKey(r.node.path)),
  }));
}

/** Executes a11yHost for WarPivotGrid. */
export function handleA11yHost(host: PivotGridHost): WarPivotGridA11yHost {
  const self = host;
  return {
    get shadowRoot() {
      return self.shadowRoot;
    },
    options: () => host.a11y,
    label: () => host.label,
    labelledBy: () => host.labelledBy,
    locale: () => host.locale,
    rtl: () => host.direction === 'rtl',
    rowFieldCount: () => host.rows.length,
    rowFieldNames: () => [...host.rows],
    rowTree: () => host.result?.rowTree,
    rows: () => host.a11yRows(),
    hasSubtotals: () => host.a11yRows().some((r) => r.kind === 'subtotal'),
    hasGrandTotal: () => host.a11yRows().some((r) => r.kind === 'grand'),
    loading: () => host.loading,
    headerRowCount: () => host.a11yDepth,
    firstRenderedRow: () => host.rowBase,
    emit: (n, d, o) => host.emit(n, d, o),
    toggleRow: (path, open) => host.setMember('rows', [...path], open),
    toggleColumn: (path, open) => host.setMember('columns', [...path], open),
    scrollToRow: (i) => host.scrollToRow(i),
    shiftColumnMember: (key, delta) => {
      const info = host.colPaths.get(key);
      if (!info || !host.result) return false;
      let parent: PivotAxisNode = host.result.colTree;
      for (const k of info.path.slice(0, -1))
        parent = parent.children.find((c) => c.key === k) ?? parent;
      const at = parent.children.findIndex(
        (c) => c.key === info.path[info.path.length - 1],
      );
      return host.reorderMember('columns', info.path, at + delta);
    },
    requestUpdate: () => host.requestUpdate(),
  };
}

/** Executes a11yRowCount for WarPivotGrid. */
export function handleA11yRowCount(host: PivotGridHost): number {
  return host.rowItems().length;
}

/** Executes a11yText for WarPivotGrid. */
export function handleA11yText(host: PivotGridHost, key: string, params?: Record<string, string | number>): string {
  return host.a11yCtl.t(key, params);
}

/** Executes auditContrast for WarPivotGrid. */
export function handleAuditContrast(host: PivotGridHost, extra: readonly WarPivotGridContrastPair[] = [],): WarPivotGridContrastIssue[] {
  const issues = getContrastIssues([...getThemeContrastPairs(host), ...extra]);
  if (issues.length) host.emit('contrast-warning', { issues });
  return issues;
}

/** Executes runA11yAudit for WarPivotGrid. */
export function handleRunA11yAudit(host: PivotGridHost): WarPivotGridA11yViolation[] {
  return getPivotA11yViolations(host.shadowRoot as ShadowRoot);
}

/** Executes getAriaSnapshot for WarPivotGrid. */
export function getAriaSnapshot(host: PivotGridHost): WarPivotGridAriaSnapshot {
  return host.a11yCtl.getAriaSnapshot();
}

/** Executes getCellHeaders for WarPivotGrid. */
export function getCellHeaders(host: PivotGridHost, row: number, col: number): WarPivotGridCellHeaders {
  return host.a11yCtl.getCellHeaders(row, col);
}

/** Executes focusCellA11y for WarPivotGrid. */
export function focusCellA11y(host: PivotGridHost, row: number, col: number): void {
  host.a11yCtl.focusCell(row, col);
}

/** Executes announceMessage for WarPivotGrid. */
export function handleAnnounceMessage(host: PivotGridHost, message: string, politeness: 'polite' | 'assertive' = 'polite',): void {
  host.a11yCtl.announce(message, politeness);
}

/** Executes a11yCalcStart for WarPivotGrid. */
export function handleA11yCalcStart(host: PivotGridHost): void {
  host.calcStartedAt = Date.now();
  host.emit('calculation-start', {});
  if (host.a11y)
    host.a11yCtl.announcer.startWork(host.a11yCtl.t('stillWorking'));
}

/** Executes a11yCalcEnd for WarPivotGrid. */
export function handleA11yCalcEnd(host: PivotGridHost): void {
  host.emit('calculation-end', {
    durationMs: Date.now() - host.calcStartedAt,
  });
  if (!host.a11y) return;
  host.a11yCtl.announcer.endWork();
  const rows = host.a11yRows().length;
  const cols = host.colItems().length;
  host.a11yCtl.announce(host.a11yCtl.summary(rows, cols));
}

/** Executes a11yCalcFail for WarPivotGrid. */
export function handleA11yCalcFail(host: PivotGridHost, error: unknown): void {
  host.emit('calculation-end', { error: String(error) });
  host.a11yCtl.announcer.endWork();
  if (host.a11y)
    host.a11yCtl.announce(
      host.a11yCtl.t('calcError', {
        error: String((error as Error)?.message ?? error),
      }),
      'assertive',
    );
}

/** Executes announce for WarPivotGrid. */
export function handleAnnounce(host: PivotGridHost, fx: PivotCellEffects | undefined): string {
  const a = host.conditionalA11y;
  return a?.enabled && a.announceRules && fx?.descriptions.length
    ? fx.descriptions.join(', ')
    : '';
}
