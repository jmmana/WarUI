/**
 * Migration helper (A14-F20): converts the options of a common tree-data grid
 * configuration to war-tree-grid options and reports what was mapped,
 * renamed, unsupported or unknown. Unknown keys are never dropped silently.
 * `treeCompatShim` wraps the conversion and warns once per legacy option.
 */
import { devWarn } from '../../base/dev-warn.js';

export type TreeMigrationStatus =
  'mapped' | 'renamed' | 'unsupported' | 'unknown';

export interface TreeMigrationEntry {
  key: string;
  status: TreeMigrationStatus;
  /** The war-tree-grid option it became, when there is one. */
  to?: string;
  guidance?: string;
}

export interface TreeMigrationResult {
  options: Record<string, unknown>;
  report: TreeMigrationEntry[];
  /** Messages for unsupported and unknown items. */
  warnings: string[];
}

type Rule =
  | { kind: 'same' }
  | { kind: 'rename'; to: string; map?: (value: unknown) => unknown }
  | { kind: 'unsupported'; guidance: string };

/** The mapping table: legacy option name -> what happens to it. */
export const TREE_MIGRATION_TABLE: Readonly<Record<string, Rule>> = {
  data: { kind: 'same' },
  columns: { kind: 'same' },
  getRowId: { kind: 'same' },
  getDataPath: { kind: 'same' },
  rowData: { kind: 'rename', to: 'data' },
  columnDefs: { kind: 'rename', to: 'columns' },
  groupDefaultExpanded: {
    kind: 'rename',
    to: 'defaultExpandDepth',
    map: (v) => (typeof v === 'number' && v < 0 ? 99 : v),
  },
  rowSelection: {
    kind: 'rename',
    to: 'selectionMode',
    map: (v) =>
      v === 'multiple' ? 'multiple' : v === 'single' ? 'single' : 'none',
  },
  childrenField: { kind: 'same' },
  idField: { kind: 'same' },
  rowHeight: { kind: 'same' },
  treeData: {
    kind: 'unsupported',
    guidance: 'Tree data is the default; remove the flag.',
  },
  autoGroupColumnDef: {
    kind: 'rename',
    to: 'treeColumn',
    map: (v) => (v as { field?: string } | undefined)?.field,
  },
  onRowGroupOpened: {
    kind: 'unsupported',
    guidance: 'Listen to the war-row-expand and war-row-collapse events.',
  },
  suppressAggFuncInHeader: {
    kind: 'unsupported',
    guidance:
      'Aggregate headers are configured per column; there is no global switch.',
  },
  enterprise: {
    kind: 'unsupported',
    guidance: 'There is no license key or feature gating; remove it.',
  },
  licenseKey: {
    kind: 'unsupported',
    guidance: 'There is no license key; remove it.',
  },
};

const COLUMN_RENAMES: Readonly<Record<string, string>> = {
  headerName: 'header',
  minWidth: 'minWidth',
  maxWidth: 'maxWidth',
  width: 'width',
  field: 'field',
  hide: 'hidden',
  cellRenderer: 'cellTemplate',
};

function migrateColumn(
  col: Record<string, unknown>,
  report: TreeMigrationEntry[],
  seen: Set<string>,
) {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(col)) {
    const to = COLUMN_RENAMES[k];
    const id = `columns[].${k}`;
    if (!to) {
      if (!seen.has(id)) {
        seen.add(id);
        report.push({
          key: id,
          status: 'unknown',
          guidance:
            'Not a known column option; check the column API reference.',
        });
      }
      out[k] = v;
      continue;
    }
    out[to] = v;
    if (!seen.has(id)) {
      seen.add(id);
      report.push(
        to === k
          ? { key: id, status: 'mapped', to: `columns[].${to}` }
          : { key: id, status: 'renamed', to: `columns[].${to}` },
      );
    }
  }
  return out;
}

export function migrateTreeGridOptions(
  legacy: Record<string, unknown>,
  settings: {
    strict?: boolean;
    target?: 'html' | 'react' | 'angular' | 'vue' | 'svelte';
  } = {},
): TreeMigrationResult {
  const options: Record<string, unknown> = {};
  const report: TreeMigrationEntry[] = [];
  const warnings: string[] = [];
  const seen = new Set<string>();
  for (const [key, value] of Object.entries(legacy)) {
    const rule = TREE_MIGRATION_TABLE[key];
    if (!rule) {
      report.push({
        key,
        status: 'unknown',
        guidance: 'Unknown option; it was kept unchanged so you can review it.',
      });
      warnings.push(`unknown option "${key}"`);
      options[key] = value;
      continue;
    }
    if (rule.kind === 'unsupported') {
      report.push({ key, status: 'unsupported', guidance: rule.guidance });
      warnings.push(`unsupported option "${key}": ${rule.guidance}`);
      continue;
    }
    const to = rule.kind === 'same' ? key : rule.to;
    let converted =
      rule.kind === 'rename' && rule.map ? rule.map(value) : value;
    if (to === 'columns' && Array.isArray(converted))
      converted = converted.map((c) =>
        migrateColumn(c as Record<string, unknown>, report, seen),
      );
    options[to] = converted;
    report.push(
      rule.kind === 'same'
        ? { key, status: 'mapped', to }
        : { key, status: 'renamed', to },
    );
  }
  if (settings.strict && warnings.length)
    throw new Error(`migration failed in strict mode: ${warnings.join('; ')}`);
  return { options, report, warnings };
}

/**
 * The compatibility shim: accepts legacy options, warns once per legacy
 * option for the lifetime of the page and returns the converted options.
 */
export function treeCompatShim(): (
  legacy: Record<string, unknown>,
) => Record<string, unknown> {
  const warned = new Set<string>();
  return (legacy) => {
    const { options, report } = migrateTreeGridOptions(legacy);
    for (const r of report) {
      if (r.status === 'mapped' || warned.has(r.key)) continue;
      warned.add(r.key);
      devWarn(
        'war-tree-grid',
        r.status === 'renamed'
          ? `deprecated option "${r.key}": use "${r.to}"`
          : `${r.status} option "${r.key}": ${r.guidance ?? ''}`,
        true,
      );
    }
    return options;
  };
}
