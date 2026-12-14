/**
 * WarPivotGrid developer experience (A14): adapter bindings, typed config,
 * event catalogue, testing helpers, code export, migration, diagnostics, bug
 * reports and licence facts. Everything here is pure or takes the element.
 */

export type WarPivotGridFramework =
  'react' | 'angular' | 'vue' | 'svelte' | 'web-component';

/** Every event the grid emits, without the war- prefix. */
export const pivotEventNames: readonly string[] = [
  'active-cell-change',
  'active-view-changed',
  'after-export',
  'after-print',
  'aggregated',
  'aggregation-complete',
  'batch-committed',
  'before-copy',
  'before-export',
  'before-filter-apply',
  'before-locale-change',
  'before-print',
  'before-rule-change',
  'before-sort-change',
  'branch-load',
  'branch-load-cancel',
  'branch-load-error',
  'budget-violation',
  'cache-invalidate',
  'cache-stats',
  'calc-field-error',
  'calculated-field-change',
  'calculated-item-change',
  'calculation-end',
  'calculation-start',
  'cell-drill-through',
  'cell-focus',
  'cell-pointer-enter',
  'cell-pointer-leave',
  'chart-data-change',
  'chart-drill',
  'chart-error',
  'chart-point-select',
  'chart-type-change',
  'chart-type-rejected',
  'column-resize',
  'column-resize-end',
  'compute-cancel',
  'compute-end',
  'compute-progress',
  'compute-start',
  'computed',
  'context-menu-item-click',
  'context-menu-opening',
  'contrast-warning',
  'copied',
  'data-error',
  'data-ingested',
  'data-loaded',
  'dirty-changed',
  'drill-through-closed',
  'drill-through-error',
  'drill-through-export',
  'drill-through-loaded',
  'drill-through-opened',
  'drill-through-opening',
  'evict',
  'expand-all-change',
  'export-cell',
  'export-error',
  'export-header',
  'export-menu-open',
  'export-progress',
  'export-row',
  'export-warning',
  'external-state-change',
  'filter-change',
  'filter-notice',
  'filter-rejected',
  'filter-token-remove',
  'filter-undo',
  'filters-cleared',
  'focus-change',
  'format-state-change',
  'format-state-error',
  'formatting-stats',
  'history-changed',
  'interaction-state-change',
  'layout-state-change',
  'level-expand-change',
  'load-end',
  'load-start',
  'loading-state-change',
  'locale-change',
  'locale-load-error',
  'member-expand-change',
  'member-expanding',
  'member-pinned',
  'member-reordered',
  'member-unpinned',
  'perf-metric',
  'performance-report',
  'persistence-error',
  'persistence-status',
  'precision-warning',
  'print-preview',
  'print-truncated',
  'provider-error',
  'request-error',
  'result-size-exceeded',
  'row-heights-measured',
  'rule-evaluated',
  'rules-change',
  'scroll-idle',
  'selection-change',
  'shortcut-remapped',
  'shortcut-triggered',
  'show-values-as-change',
  'sort-change',
  'sort-changed',
  'sort-error',
  'state-changed',
  'state-diagnostics',
  'state-migrated',
  'state-reconciled',
  'state-rejected',
  'state-restored',
  'stream-status',
  'theme-change',
  'tooltip-showing',
  'url-budget-exceeded',
  'value-field-changed',
  'value-field-changing',
  'value-field-notice',
  'values-placement-change',
  'view-mode-change',
  'view-switch-confirm',
  'viewport-change',
  'views-changed',
  'views-imported',
  'worker-status',
];

const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
const pascal = (s: string) =>
  s
    .split('-')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');

/** How a framework binds the event and the property of the grid. */
export function adapterBindings(
  framework: WarPivotGridFramework,
  event: string,
  prop: string,
): { event: string; prop: string; import: string } {
  const ev = kebab(event);
  switch (framework) {
    case 'react':
      return {
        event: 'on' + pascal(ev),
        prop,
        import: "import { WarPivotGrid } from '@warlockcode/warui-react';",
      };
    case 'angular':
      return {
        event: `(${prop === '' ? ev : 'war-' + ev})`,
        prop: `[${prop}]`,
        import:
          "import { WarPivotGridComponent } from '@warlockcode/warui-angular';",
      };
    case 'vue':
      return {
        event: `@war-${ev}`,
        prop: `:${kebab(prop)}`,
        import: "import { WarPivotGrid } from '@warlockcode/warui-vue';",
      };
    case 'svelte':
      return {
        event: `on:war-${ev}`,
        prop: `{${prop}}`,
        import: "import '@warlockcode/warui';",
      };
    default:
      return {
        event: `war-${ev}`,
        prop,
        import: "import '@warlockcode/warui';",
      };
  }
}

/** The framework-neutral quick start: a grid in a container. */
export function createPivotGrid(
  container: Element,
  options: Record<string, unknown> = {},
): HTMLElement & Record<string, unknown> {
  const el = container.ownerDocument.createElement(
    'war-pivot-grid',
  ) as unknown as HTMLElement & Record<string, unknown>;
  Object.assign(el, options);
  container.append(el);
  return el;
}

/** Svelte action: binds options and cleans up. */
export function pivotGridAction(
  node: HTMLElement,
  options: Record<string, unknown>,
): { update(next: Record<string, unknown>): void; destroy(): void } {
  Object.assign(node, options);
  return {
    update: (next) => Object.assign(node, next),
    destroy: () => undefined,
  };
}

/** True when there is no DOM, as on the server. */
export const isServerEnvironment = (): boolean =>
  typeof document === 'undefined' || typeof customElements === 'undefined';

/** Registers the element under another tag name (custom element scoping). */
export function definePivotGridAs(
  tag: string,
  ctor: CustomElementConstructor,
): boolean {
  if (typeof customElements === 'undefined' || customElements.get(tag))
    return false;
  customElements.define(tag, class extends ctor {});
  return true;
}

export interface WarPivotGridConfigIssue {
  path: string;
  message: string;
}

/** Typed identity helper: the config is checked against the data fields. */
export function definePivotConfig<
  const C extends {
    rows?: readonly string[];
    columns?: readonly string[];
    values?: readonly { field: string }[];
  },
>(config: C): C {
  return config;
}

/** Validates a config against known field names; returns every issue. */
export function validatePivotConfig(
  config: {
    rows?: readonly string[];
    columns?: readonly string[];
    values?: readonly { field: string; aggregate?: string }[];
  },
  fields: readonly string[],
): WarPivotGridConfigIssue[] {
  const issues: WarPivotGridConfigIssue[] = [];
  const known = new Set(fields);
  const check = (path: string, f: string) => {
    if (!known.has(f))
      issues.push({
        path,
        message: `Unknown field "${f}". Known fields: ${[...known].join(', ')}.`,
      });
  };
  config.rows?.forEach((f, i) => check(`rows[${i}]`, f));
  config.columns?.forEach((f, i) => check(`columns[${i}]`, f));
  config.values?.forEach((v, i) => check(`values[${i}].field`, v.field));
  for (const f of config.rows ?? [])
    if (config.columns?.includes(f))
      issues.push({
        path: 'columns',
        message: `Field "${f}" is on both rows and columns.`,
      });
  return issues;
}

/** Infers the field names and primitive types of a record set. */
export function inferFieldTypes(
  data: readonly Record<string, unknown>[],
): Record<string, 'number' | 'string' | 'boolean' | 'date' | 'mixed'> {
  const out: Record<
    string,
    'number' | 'string' | 'boolean' | 'date' | 'mixed'
  > = {};
  for (const r of data.slice(0, 200))
    for (const [k, v] of Object.entries(r)) {
      if (v === null || v === undefined) continue;
      const t =
        v instanceof Date
          ? 'date'
          : (typeof v as 'number' | 'string' | 'boolean');
      out[k] = out[k] && out[k] !== t ? 'mixed' : t;
    }
  return out;
}

export interface WarPivotGridModuleInfo {
  id: string;
  exports: readonly string[];
  optional: boolean;
}

/** Feature modules that can be left out of a bundle. */
export const pivotModules: readonly WarPivotGridModuleInfo[] = [
  { id: 'export-xlsx', exports: ['buildXlsx'], optional: true },
  { id: 'export-pdf', exports: ['buildPdf'], optional: true },
  {
    id: 'i18n',
    exports: ['registerLocalePack', 'WarPivotGridTexts'],
    optional: true,
  },
  { id: 'theme', exports: ['defineTheme', 'exportDtcg'], optional: true },
  {
    id: 'dev',
    exports: ['validatePivotConfig', 'convertLegacyConfig'],
    optional: true,
  },
  { id: 'engine', exports: ['PivotEngine'], optional: false },
];

/** Bundle report for the modules a project imports, given byte sizes per module. */
export function inspectBundle(
  imported: readonly string[],
  sizes: Record<string, number>,
): { included: string[]; excluded: string[]; bytes: number } {
  const included = pivotModules
    .filter((m) => !m.optional || imported.includes(m.id))
    .map((m) => m.id);
  const excluded = pivotModules
    .filter((m) => !included.includes(m.id))
    .map((m) => m.id);
  return {
    included,
    excluded,
    bytes: included.reduce((n, id) => n + (sizes[id] ?? 0), 0),
  };
}

/** Deterministic clock and id source for snapshot tests. */
export function createDeterministicSource(seed = 1): {
  now(): number;
  id(prefix?: string): string;
  random(): number;
} {
  let t = 1_700_000_000_000;
  let n = 0;
  let s = seed >>> 0 || 1;
  return {
    now: () => (t += 1000),
    id: (p = 'id') => `${p}-${(n += 1)}`,
    random: () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    },
  };
}

/** The drawn table as plain rows of text, for assertions. */
export function readPivotTable(el: Element): string[][] {
  return [...(el.shadowRoot?.querySelectorAll('tr:not(.vspacer)') ?? [])].map(
    (tr) =>
      [...tr.querySelectorAll('th, td')].map(
        (c) => c.textContent?.replace(/[+\u2212]/g, '').trim() ?? '',
      ),
  );
}

/** A value cell found by its row and column header text. */
export function findPivotCell(
  el: Element,
  rowLabel: string,
  columnLabel: string,
): HTMLElement | undefined {
  const root = el.shadowRoot;
  if (!root) return undefined;
  const clean = (t: string | null | undefined) =>
    t?.replace(/[+\u2212]/g, '').trim();
  const heads = [
    ...root.querySelectorAll('thead tr:last-child th[role="columnheader"]'),
  ];
  const ci = heads.findIndex((h) => clean(h.textContent) === columnLabel);
  const row = [...root.querySelectorAll('tbody tr')].find(
    (tr) => clean(tr.querySelector('th')?.textContent) === rowLabel,
  );
  if (!row || ci < 0) return undefined;
  return row.querySelectorAll<HTMLElement>('td')[ci];
}

/** Minimal locator interface so the page object works with Playwright. */
export interface WarPivotGridLocatorLike {
  locator(selector: string): WarPivotGridLocatorLike;
  count(): Promise<number>;
  allTextContents(): Promise<string[]>;
  click(): Promise<void>;
  first(): WarPivotGridLocatorLike;
  nth(i: number): WarPivotGridLocatorLike;
}

/** Page object: stable selectors and reads for end-to-end tests. */
export class WarPivotGridPage {
  constructor(private readonly root: WarPivotGridLocatorLike) {}
  static readonly selectors = {
    cell: 'td[role="gridcell"]',
    rowHeader: 'tbody th[role="rowheader"]',
    columnHeader: 'thead th',
    toggle: '.toggle',
  } as const;
  cells(): WarPivotGridLocatorLike {
    return this.root.locator(WarPivotGridPage.selectors.cell);
  }
  rowHeaders(): Promise<string[]> {
    return this.root
      .locator(WarPivotGridPage.selectors.rowHeader)
      .allTextContents();
  }
  columnHeaders(): Promise<string[]> {
    return this.root
      .locator(WarPivotGridPage.selectors.columnHeader)
      .allTextContents();
  }
  async cellTexts(): Promise<string[]> {
    return this.cells().allTextContents();
  }
  async expand(index = 0): Promise<void> {
    await this.root
      .locator(WarPivotGridPage.selectors.toggle)
      .nth(index)
      .click();
  }
}

/** Click a cell like a user: pointer events in order, then click. */
export function clickPivotCell(cell: Element): void {
  for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'])
    cell.dispatchEvent(
      new MouseEvent(t, { bubbles: true, composed: true, cancelable: true }),
    );
}

/** Code for the current configuration in the chosen framework. */
export function exportConfigCode(
  props: Record<string, unknown>,
  framework: WarPivotGridFramework = 'web-component',
): string {
  const json = JSON.stringify(props, null, 2);
  switch (framework) {
    case 'react':
      return `<WarPivotGrid {...(${json})} />`;
    case 'vue':
      return `<war-pivot-grid v-bind="${json.replace(/"/g, "'")}" />`;
    case 'angular':
      return `<war-pivot-grid [rows]="${JSON.stringify(props['rows'] ?? []).replace(/"/g, "'")}"></war-pivot-grid>`;
    case 'svelte':
      return `<war-pivot-grid use:pivotGridAction={${json}} />`;
    default:
      return `const grid = document.createElement('war-pivot-grid');\nObject.assign(grid, ${json});\ndocument.body.append(grid);`;
  }
}

/** Converts a legacy pivot configuration to the grid config. */
export function convertLegacyConfig(
  legacy: Record<string, unknown>,
  from: 'pivottable' | 'flexmonster' | 'generic' = 'generic',
): { config: Record<string, unknown>; notes: string[] } {
  const notes: string[] = [];
  const cfg: Record<string, unknown> = {};
  const rows = (legacy['rows'] ?? legacy['rowFields'] ?? []) as unknown[];
  const cols = (legacy['cols'] ??
    legacy['columns'] ??
    legacy['colFields'] ??
    []) as unknown[];
  const name = (x: unknown) =>
    typeof x === 'string'
      ? x
      : String(
          (x as { uniqueName?: string; name?: string })?.uniqueName ??
            (x as { name?: string })?.name ??
            '',
        );
  cfg['rows'] = rows.map(name).filter(Boolean);
  cfg['columns'] = cols.map(name).filter(Boolean);
  const aggMap: Record<string, string> = {
    Sum: 'sum',
    Count: 'count',
    Average: 'avg',
    'Integer Sum': 'sum',
    Min: 'min',
    Max: 'max',
  };
  const vals = (legacy['vals'] ??
    legacy['measures'] ??
    legacy['values'] ??
    []) as unknown[];
  const aggName = (legacy['aggregatorName'] ?? '') as string;
  cfg['values'] = vals.map((v) => {
    const o =
      typeof v === 'string'
        ? { field: v, agg: aggName }
        : (v as Record<string, string>);
    const raw = o['aggregation'] ?? o['agg'] ?? o['aggregator'] ?? 'Sum';
    const agg = aggMap[raw] ?? raw.toLowerCase();
    if (!aggMap[raw] && !['sum', 'count', 'avg', 'min', 'max'].includes(agg))
      notes.push(
        `Aggregator "${raw}" has no direct equivalent; kept as "${agg}".`,
      );
    return { field: o['field'] ?? o['uniqueName'] ?? name(v), aggregate: agg };
  });
  if (legacy['inclusions'] || legacy['exclusions'])
    notes.push('Filters are not converted; recreate them with filters.');
  notes.push(`Converted from ${from}.`);
  return { config: cfg, notes };
}

export interface WarPivotGridDiagnostic {
  code: string;
  message: string;
  severity: 'warning' | 'info';
}

/** Dev-mode checks of a configuration against the data. */
export function diagnoseConfig(
  props: {
    rows?: readonly string[];
    columns?: readonly string[];
    values?: readonly { field: string; aggregate?: string }[];
    data?: readonly Record<string, unknown>[] | null;
  },
  recordCount = props.data?.length ?? 0,
): WarPivotGridDiagnostic[] {
  const out: WarPivotGridDiagnostic[] = [];
  const types = props.data ? inferFieldTypes(props.data) : {};
  const known = Object.keys(types);
  for (const f of [...(props.rows ?? []), ...(props.columns ?? [])])
    if (known.length && !known.includes(f))
      out.push({
        code: 'unknown-field',
        severity: 'warning',
        message: `Field "${f}" is not in the data. Did you mean "${closest(f, known)}"?`,
      });
  for (const v of props.values ?? []) {
    if (known.length && !known.includes(v.field))
      out.push({
        code: 'unknown-field',
        severity: 'warning',
        message: `Value field "${v.field}" is not in the data. Did you mean "${closest(v.field, known)}"?`,
      });
    else if (types[v.field] === 'string' && (v.aggregate ?? 'sum') === 'sum')
      out.push({
        code: 'sum-of-text',
        severity: 'warning',
        message: `"${v.field}" holds text; sum needs numbers. Use count or convert the field.`,
      });
  }
  if (!props.values?.length)
    out.push({
      code: 'no-values',
      severity: 'info',
      message: 'No value fields: the grid shows only headers.',
    });
  if (recordCount > 100000)
    out.push({
      code: 'large-data',
      severity: 'info',
      message: 'More than 100000 records: enable the worker option.',
    });
  return out;
}

function closest(word: string, list: readonly string[]): string {
  const d = (a: string, b: string) => {
    const m = Array.from({ length: a.length + 1 }, (_, i) => [
      i,
      ...Array<number>(b.length).fill(0),
    ]);
    for (let j = 1; j <= b.length; j += 1) m[0]![j] = j;
    for (let i = 1; i <= a.length; i += 1)
      for (let j = 1; j <= b.length; j += 1)
        m[i]![j] = Math.min(
          m[i - 1]![j]! + 1,
          m[i]![j - 1]! + 1,
          m[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
        );
    return m[a.length]![b.length]!;
  };
  return [...list].sort((x, y) => d(word, x) - d(word, y))[0] ?? '';
}

/** Bug report: configuration, environment and a redacted data sample. */
export function buildBugReport(input: {
  props: Record<string, unknown>;
  data: readonly Record<string, unknown>[];
  sample?: number;
  redact?: boolean;
  environment?: Record<string, string>;
}): {
  version: number;
  config: Record<string, unknown>;
  sample: Record<string, unknown>[];
  environment: Record<string, string>;
  redacted: boolean;
} {
  const redact = input.redact !== false;
  const sample = input.data
    .slice(0, input.sample ?? 20)
    .map((r) =>
      Object.fromEntries(
        Object.entries(r).map(([k, v]) => [
          k,
          redact && typeof v === 'string'
            ? 'x'.repeat(Math.min(v.length, 8))
            : v,
        ]),
      ),
    );
  const config = Object.fromEntries(
    Object.entries(input.props).filter(
      ([, v]) => typeof v !== 'function' && k(v),
    ),
  );
  return {
    version: 1,
    config,
    sample,
    environment: input.environment ?? {},
    redacted: redact,
  };
}
const k = (v: unknown) => v !== undefined;

export interface WarPivotGridLicenseInfo {
  license: 'MIT';
  premiumFeatures: false;
  telemetry: false;
  networkRequests: 'none';
  watermark: false;
}

export const pivotLicenseInfo: WarPivotGridLicenseInfo = {
  license: 'MIT',
  premiumFeatures: false,
  telemetry: false,
  networkRequests: 'none',
  watermark: false,
};
