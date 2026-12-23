import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridLayoutStateSnapshot, WarPivotGridPreserveState } from './pivot-grid-render-types.js';
import { LAYOUT_STATE_VERSION } from './pivot-grid-state-read.js';
import { devWarn } from '../../base/dev-warn.js';
import { getMemberPathKey, type PivotAxisNode } from './pivot-engine.js';
import type { WarPivotGridExpansionState, WarPivotGridPivotState } from './pivot-grid-state-types.js';
import type { WarPivotGridStateDiagnostic } from './pivot-state.js';
import type { Snapshot } from './pivot-grid-diagnostics.js';

/** Executes setLayoutState for WarPivotGrid. */
export function setLayoutState(host: PivotGridHost, state: unknown): void {
  const s = state as Partial<WarPivotGridLayoutStateSnapshot> & {
    version?: unknown;
  };
  if (!s || typeof s !== 'object')
    throw new Error('war-pivot-grid: layout state must be an object');
  if (typeof s.version !== 'number' || s.version !== LAYOUT_STATE_VERSION)
    throw new Error(
      `war-pivot-grid: unsupported layout state version ${String(s.version)} (host build reads version ${LAYOUT_STATE_VERSION})`,
    );
  const known = new Set([
    'version',
    'layoutForm',
    'compactIndent',
    'viewMode',
    'defaultExpandDepth',
    'expansion',
    'columnWidths',
  ]);
  for (const k of Object.keys(s))
    if (!known.has(k))
      devWarn(
        'war-pivot-grid',
        `ignored unknown layout state key "${k}"`,
        true,
      );
  if (s.layoutForm) host.layoutForm = s.layoutForm;
  if (typeof s.compactIndent === 'number')
    host.compactIndent = s.compactIndent;
  if (s.viewMode) host.viewMode = s.viewMode;
  if (typeof s.defaultExpandDepth === 'number')
    host.defaultExpandDepth = s.defaultExpandDepth;
  if (s.expansion) {
    host.overrides = { rows: new Map(), columns: new Map() };
    for (const axis of ['rows', 'columns'] as const)
      for (const e of s.expansion[axis] ?? [])
        host.overrides[axis].set(getMemberPathKey(e.path), !!e.expanded);
  }
  if (s.columnWidths) {
    host.manualWidths.clear();
    for (const [k, v] of Object.entries(s.columnWidths))
      host.manualWidths.set(k, v);
  }
  host.widthsTick += 1;
  host.requestUpdate();
}


/** Executes setExpansionState for WarPivotGrid. */
export function setExpansionState(host: PivotGridHost, state: WarPivotGridExpansionState, diagnostics: WarPivotGridStateDiagnostic[] = [],): WarPivotGridStateDiagnostic[] {
  if (state.mode === 'all') {
    host.expandAll();
    return diagnostics;
  }
  if (state.mode === 'level') {
    host.defaultExpandDepth = state.level ?? 0;
    host.overrides = { rows: new Map(), columns: new Map() };
    host.requestUpdate();
    return diagnostics;
  }
  const resolver = host.stateOptions?.memberKeyResolver;
  const keyOf = (p: readonly string[]) =>
    (resolver
      ? p.map((m, i) => resolver(m, i, p.slice(0, i + 1)))
      : [...p]
    ).join('\u0000');
  const next: Record<'rows' | 'columns', Map<string, boolean>> = {
    rows: new Map(),
    columns: new Map(),
  };
  for (const axis of ['rows', 'columns'] as const) {
    const known = new Map<string, readonly string[]>();
    const walk = (n: PivotAxisNode) => {
      for (const c of n.children) {
        known.set(keyOf(c.path), c.path);
        walk(c);
      }
    };
    const tree = host.tree(axis);
    if (tree) walk(tree);
    for (const e of state[axis] ?? []) {
      const actual = known.get(e.path.join('\u0000'));
      if (!actual && tree) {
        diagnostics.push({
          code: 'missing-member',
          path: `$.expansion.${axis}`,
          severity: 'warning',
          message: `The member ${e.path.join(' / ')} no longer exists.`,
        });
        continue;
      }
      next[axis].set(getMemberPathKey(actual ?? e.path), e.expanded);
    }
  }
  if (state.level !== undefined) host.defaultExpandDepth = state.level;
  host.overrides = next;
  host.requestUpdate();
  return diagnostics;
}


/** Executes snapshotState for WarPivotGrid. */
export function handleSnapshotState(host: PivotGridHost, o: WarPivotGridPreserveState): Snapshot {
  const scroller = host.shadowRoot?.querySelector('.scroller');
  const anchor =
    host.shadowRoot?.querySelector<HTMLElement>('tbody tr[data-key]');
  return {
    o,
    rows: new Map(host.overrides.rows),
    columns: new Map(host.overrides.columns),
    filters: { ...(host.filters ?? {}) },
    scrollTop: scroller?.scrollTop ?? 0,
    anchor: anchor?.dataset['key'],
  };
}


/** Executes setPivotState for WarPivotGrid. */
export function setPivotState(host: PivotGridHost, state: unknown): boolean {
  const s = ((state as { pivotState?: unknown })?.pivotState ?? state) as
    Partial<WarPivotGridPivotState> | undefined;
  if (!s || s.version !== 1 || !s.fields) return false;
  host.batchUpdate((g) => {
    g.rows = [...(s.fields?.rows ?? [])];
    g.columns = [...(s.fields?.columns ?? [])];
    g.values = [...(s.fields?.values ?? [])];
  });
  if (s.layout) host.setLayoutState(s.layout);
  if (s.format) host.setFormatState(s.format);
  host.chartTypeValue = s.chartType;
  host.chartTypeManual = !!s.chartTypeManual;
  for (const b of host.chartBindings)
    if (s.chartType) b.binding.setType(s.chartType);
  return true;
}
