/** Opt-in testing, tooling and documentation helpers for WarDataList (area A14). Pure. */

export type WarDataListFieldPath<T> = {
  [K in keyof T & string]: T[K] extends readonly unknown[]
    ? K
    : T[K] extends object
      ? K | `${K}.${WarDataListFieldPath<T[K]>}`
      : K;
}[keyof T & string];

export interface WarDataListTypedItemEvent<T> {
  item: T;
  index: number;
  key: PropertyKey;
}

export interface WarDataListTypedConfig<T> {
  data: readonly T[];
  itemKey: (keyof T & string) | ((item: T) => PropertyKey);
  sortField?: WarDataListFieldPath<T>;
  filterField?: WarDataListFieldPath<T>;
  groupBy?: WarDataListFieldPath<T> | ((item: T) => string);
  itemTemplate?: (
    ctx: WarDataListTypedItemEvent<T> & { selected: boolean },
  ) => string;
  headerTemplate?: (ctx: { count: number }) => string;
  footerTemplate?: (ctx: { count: number }) => string;
  emptyTemplate?: () => string;
  loadingTemplate?: () => string;
  onItemClick?: (event: WarDataListTypedItemEvent<T>) => void;
}

/** Identity helper that lets TypeScript infer the item type from `data`. */
export function defineDataListConfig<T>(
  config: WarDataListTypedConfig<T>,
): WarDataListTypedConfig<T> {
  return config;
}

export function resolveKey<T>(
  config: Pick<WarDataListTypedConfig<T>, 'itemKey'>,
  item: T,
): PropertyKey {
  return typeof config.itemKey === 'function'
    ? config.itemKey(item)
    : (item[config.itemKey] as PropertyKey);
}

export function getByPath(value: unknown, path: string): unknown {
  let current = value;
  for (const part of path.split('.')) {
    if (current === null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

export type WarDataListStability =
  'stable' | 'beta' | 'experimental' | 'deprecated';

export interface WarDataListApiEntry {
  name: string;
  tier: WarDataListStability;
  since: string;
  note?: string;
}

export const WAR_DATA_LIST_API: readonly WarDataListApiEntry[] = [
  { name: 'items', tier: 'stable', since: '0.1.0' },
  { name: 'itemKey', tier: 'stable', since: '0.1.0' },
  { name: 'selectionMode', tier: 'stable', since: '0.1.0' },
  { name: 'virtualize', tier: 'beta', since: '0.2.0' },
  { name: 'applyOps', tier: 'beta', since: '0.4.0' },
  { name: 'runOffThread', tier: 'experimental', since: '0.4.0' },
  {
    name: 'onSelect',
    tier: 'deprecated',
    since: '0.1.0',
    note: 'Use the selection-change event.',
  },
];

export function filterApi(
  tiers: readonly WarDataListStability[],
  entries: readonly WarDataListApiEntry[] = WAR_DATA_LIST_API,
): WarDataListApiEntry[] {
  return entries.filter((entry) => tiers.includes(entry.tier));
}

export function apiReferenceJson(
  entries: readonly WarDataListApiEntry[] = WAR_DATA_LIST_API,
): string {
  return JSON.stringify({ schema: 1, entries }, null, 2);
}

export type WarDataListDeprecationMode = 'once' | 'always' | 'off';

export interface WarDataListDiagnostic {
  code: string;
  message: string;
}

/** Runtime deprecation notices with once, always or off behaviour (F05). */
export function createDeprecationNotifier(
  mode: WarDataListDeprecationMode,
  sink: (diagnostic: WarDataListDiagnostic) => void,
) {
  const seen = new Set<string>();
  return (name: string, replacement: string): boolean => {
    if (mode === 'off') return false;
    if (mode === 'once' && seen.has(name)) return false;
    seen.add(name);
    sink({
      code: 'WDL-D001',
      message: `${name} is deprecated; use ${replacement}.`,
    });
    return true;
  };
}

export interface WarDataListMigrationRule {
  name: string;
  from: string;
  to: string;
}

export const WAR_DATA_LIST_MIGRATIONS: readonly WarDataListMigrationRule[] = [
  { name: 'rename-on-select', from: 'onSelect', to: 'onSelectionChange' },
  { name: 'rename-row-key', from: 'rowKey', to: 'itemKey' },
];

/** Applies rename rules to a config object; returns the result and a report. */
export function migrateConfig(
  config: Record<string, unknown>,
  options: { dryRun?: boolean; transform?: string } = {},
  rules: readonly WarDataListMigrationRule[] = WAR_DATA_LIST_MIGRATIONS,
): {
  config: Record<string, unknown>;
  report: { transform: string; from: string; to: string }[];
} {
  const out = { ...config };
  const report: { transform: string; from: string; to: string }[] = [];
  for (const rule of rules) {
    if (options.transform && options.transform !== rule.name) continue;
    if (!(rule.from in out)) continue;
    report.push({ transform: rule.name, from: rule.from, to: rule.to });
    if (!options.dryRun) {
      out[rule.to] = out[rule.from];
      delete out[rule.from];
    }
  }
  return { config: out, report };
}

export const WAR_DATA_LIST_WARNINGS = {
  'WDL-W001': 'items have duplicate keys',
  'WDL-W002': 'items is not an array',
  'WDL-W003': 'virtualize is on without a fixed height',
  'WDL-W004': 'multiple selection without an accessible label',
} as const;
export type WarDataListWarningCode = keyof typeof WAR_DATA_LIST_WARNINGS;

/** Detects common misuse in a config (F07). */
export function checkDevWarnings(
  config: {
    items?: unknown;
    itemKey?: string;
    virtualize?: boolean;
    height?: string | number;
    selectionMode?: string;
    label?: string;
  },
  enabled: boolean | readonly WarDataListWarningCode[] = true,
): WarDataListWarningCode[] {
  if (enabled === false) return [];
  const found: WarDataListWarningCode[] = [];
  if (config.items !== undefined && !Array.isArray(config.items))
    found.push('WDL-W002');
  else if (Array.isArray(config.items) && config.itemKey) {
    const keys = (config.items as Record<string, unknown>[]).map(
      (item) => item[config.itemKey!],
    );
    if (new Set(keys).size !== keys.length) found.push('WDL-W001');
  }
  if (config.virtualize && config.height === undefined) found.push('WDL-W003');
  if (config.selectionMode === 'multiple' && !config.label)
    found.push('WDL-W004');
  return enabled === true ? found : found.filter((c) => enabled.includes(c));
}

export interface WarDataListDebugOptions {
  showKeys?: boolean;
  showRenderCounts?: boolean;
  showVirtualRange?: boolean;
  showFocus?: boolean;
}

export function debugLines(
  info: {
    keys: readonly PropertyKey[];
    renders: Record<string, number>;
    range?: [number, number];
    focus?: PropertyKey;
  },
  options: boolean | WarDataListDebugOptions,
): string[] {
  if (!options) return [];
  const all = options === true;
  const o = all ? {} : options;
  const lines: string[] = [];
  if (all || o.showKeys)
    lines.push(`keys: ${info.keys.map(String).join(', ')}`);
  if (all || o.showRenderCounts)
    lines.push(`renders: ${JSON.stringify(info.renders)}`);
  if ((all || o.showVirtualRange) && info.range)
    lines.push(`range: ${info.range[0]}-${info.range[1]}`);
  if ((all || o.showFocus) && info.focus !== undefined)
    lines.push(`focus: ${String(info.focus)}`);
  return lines;
}

export interface WarDataListDevtoolsEvent {
  type: string;
  at: number;
  detail?: unknown;
}

/** Event log hook plus versioned state snapshots (F09). */
export function createDevtoolsHook(
  hook?: (event: WarDataListDevtoolsEvent) => void,
  now: () => number = () => Date.now(),
) {
  const log: WarDataListDevtoolsEvent[] = [];
  return {
    log,
    emit(type: string, detail?: unknown) {
      const event = { type, at: now(), detail };
      log.push(event);
      hook?.(event);
    },
    snapshot(state: Record<string, unknown>) {
      return JSON.stringify({ schema: 1, state });
    },
    restore(json: string): Record<string, unknown> | undefined {
      try {
        const parsed = JSON.parse(json) as {
          schema?: number;
          state?: Record<string, unknown>;
        };
        return parsed.schema === 1 ? parsed.state : undefined;
      } catch {
        return undefined;
      }
    },
  };
}

export interface WarDataListHarnessTarget {
  getItemKeys(): PropertyKey[];
  select(key: PropertyKey): void;
  pressKey(key: string): void;
  getSelectedKeys(): PropertyKey[];
  getFocusedKey(): PropertyKey | undefined;
  settled(): Promise<unknown>;
}

/** Test harness: stable queries and actions over a list (F10). */
export class WarDataListHarness {
  private constructor(private readonly target: WarDataListHarnessTarget) {}
  static create(target: WarDataListHarnessTarget): WarDataListHarness {
    return new WarDataListHarness(target);
  }
  getItems(): PropertyKey[] {
    return this.target.getItemKeys();
  }
  getItemByKey(key: PropertyKey): PropertyKey | undefined {
    return this.getItems().find((k) => k === key);
  }
  select(key: PropertyKey): this {
    this.target.select(key);
    return this;
  }
  pressKey(key: string): this {
    this.target.pressKey(key);
    return this;
  }
  getSelectedKeys(): PropertyKey[] {
    return this.target.getSelectedKeys();
  }
  getFocusedKey(): PropertyKey | undefined {
    return this.target.getFocusedKey();
  }
  async waitForStable(): Promise<void> {
    await this.target.settled();
  }
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type WarDataListFixtureField =
  'id' | 'name' | 'number' | 'boolean' | readonly string[];

/** Deterministic fixtures from a schema and a seed (F11). */
export function createFixtures<
  T extends Record<string, unknown> = Record<string, unknown>,
>(
  schema: Record<string, WarDataListFixtureField>,
  count: number,
  seed = 1,
): T[] {
  const random = mulberry32(seed);
  return Array.from({ length: count }, (_, i) => {
    const row: Record<string, unknown> = {};
    for (const [field, kind] of Object.entries(schema)) {
      if (kind === 'id') row[field] = i + 1;
      else if (kind === 'name')
        row[field] = `Name ${Math.floor(random() * 1000)}`;
      else if (kind === 'number') row[field] = Math.floor(random() * 100);
      else if (kind === 'boolean') row[field] = random() > 0.5;
      else row[field] = kind[Math.floor(random() * kind.length)];
    }
    return row as T;
  });
}

export class WarDataListMockDataSource<T> {
  calls = 0;
  constructor(
    private readonly rows: readonly T[],
    private readonly options: {
      latencyMs?: number;
      failOnPage?: number;
      totalCount?: number;
      wait?: (ms: number) => Promise<void>;
    } = {},
  ) {}
  async load(
    page: number,
    size: number,
  ): Promise<{ items: T[]; total: number }> {
    this.calls++;
    if (this.options.latencyMs)
      await (
        this.options.wait ??
        ((ms) => new Promise<void>((r) => setTimeout(r, ms)))
      )(this.options.latencyMs);
    if (page === this.options.failOnPage)
      throw new Error(`Mock failure on page ${page}`);
    return {
      items: this.rows.slice((page - 1) * size, page * size),
      total: this.options.totalCount ?? this.rows.length,
    };
  }
}

/** Stable e2e selector contract (F12). */
export function testSelector(
  parts: { key?: PropertyKey; state?: string; prefix?: string } = {},
): string {
  const prefix = parts.prefix ? `[data-testid^="${parts.prefix}"]` : '';
  const key =
    parts.key === undefined ? '' : `[data-war-item-key="${String(parts.key)}"]`;
  const state = parts.state ? `[data-war-state~="${parts.state}"]` : '';
  return `[data-war-component="data-list"] ${prefix}${key}${state}`.replace(
    / $/,
    '',
  );
}

export interface WarDataListA11yFinding {
  rule: string;
  message: string;
}

/** Lightweight structural audit of rendered markup (F13). */
export function runA11yAudit(root: ParentNode): WarDataListA11yFinding[] {
  const findings: WarDataListA11yFinding[] = [];
  const list = root.querySelector('[role="list"], [role="listbox"]');
  if (!list)
    return [{ rule: 'role', message: 'No list or listbox role found.' }];
  const items = list.querySelectorAll('[role="listitem"], [role="option"]');
  if (
    list.getAttribute('role') === 'listbox' &&
    !list.hasAttribute('aria-label') &&
    !list.hasAttribute('aria-labelledby')
  )
    findings.push({
      rule: 'name',
      message: 'listbox needs an accessible name.',
    });
  const tabbable = [...items].filter((i) => i.getAttribute('tabindex') === '0');
  if (items.length && tabbable.length !== 1)
    findings.push({
      rule: 'roving',
      message: `Expected one tabbable item, found ${tabbable.length}.`,
    });
  return findings;
}

export interface WarDataListKeyboardContract {
  steps: { press: string; expectFocus: PropertyKey }[];
}

export function assertKeyboardContract(
  harness: WarDataListHarness,
  contract: WarDataListKeyboardContract,
): string[] {
  const failures: string[] = [];
  for (const step of contract.steps) {
    harness.pressKey(step.press);
    const actual = harness.getFocusedKey();
    if (actual !== step.expectFocus)
      failures.push(
        `${step.press}: expected ${String(step.expectFocus)}, got ${String(actual)}`,
      );
  }
  return failures;
}

export interface WarDataListVisualConfig {
  themes: readonly string[];
  density: readonly string[];
  dir: readonly ('ltr' | 'rtl')[];
  states: readonly string[];
  threshold: number;
}

export function buildVisualMatrix(config: WarDataListVisualConfig): string[] {
  const names: string[] = [];
  for (const theme of config.themes)
    for (const density of config.density)
      for (const dir of config.dir)
        for (const state of config.states)
          names.push(`${theme}-${density}-${dir}-${state}`);
  return names;
}

/** Fraction of differing pixels; passes when under the threshold. */
export function diffRatio(
  a: ArrayLike<number>,
  b: ArrayLike<number>,
  threshold: number,
): { ratio: number; passed: boolean } {
  const length = Math.max(a.length, b.length);
  if (!length) return { ratio: 0, passed: true };
  let diff = 0;
  for (let i = 0; i < length; i++) if (a[i] !== b[i]) diff++;
  const ratio = diff / length;
  return { ratio, passed: ratio <= threshold };
}

/** Deterministic scheduler: queued work runs only when flushed (F15). */
export function createDeterministicScheduler(start = 0) {
  let time = start;
  const queue: { at: number; run: () => void }[] = [];
  return {
    now: () => time,
    schedule(run: () => void, delay = 0) {
      queue.push({ at: time + delay, run });
    },
    flushScheduled(advance = Infinity): number {
      const limit = time + advance;
      let ran = 0;
      queue.sort((x, y) => x.at - y.at);
      while (queue.length && queue[0]!.at <= limit) {
        const next = queue.shift()!;
        time = Math.max(time, next.at);
        next.run();
        ran++;
      }
      return ran;
    },
  };
}

export type WarDataListControlSchema = Record<
  string,
  {
    type: 'boolean' | 'number' | 'choice';
    default: string | number | boolean;
    options?: readonly string[];
  }
>;

export function encodeListPlayground(
  values: Record<string, string | number | boolean>,
  schema: WarDataListControlSchema,
): string {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(values))
    if (name in schema && value !== schema[name]!.default)
      params.set(name, String(value));
  return params.toString();
}

export function decodeListPlayground(
  query: string,
  schema: WarDataListControlSchema,
): Record<string, string | number | boolean> {
  const params = new URLSearchParams(query);
  const out: Record<string, string | number | boolean> = {};
  for (const [name, control] of Object.entries(schema)) {
    const raw = params.get(name);
    let value: string | number | boolean = control.default;
    if (raw !== null) {
      if (control.type === 'boolean') value = raw === 'true';
      else if (control.type === 'number') {
        const n = Number(raw);
        value = Number.isFinite(n) ? n : control.default;
      } else if (!control.options || control.options.includes(raw)) value = raw;
    }
    out[name] = value;
  }
  return out;
}

export type WarDataListSourceBinding =
  'html' | 'react' | 'vue' | 'angular' | 'svelte' | 'solid';

/** Source generated for each binding from the same configuration (F17). */
export function generateSource(
  binding: WarDataListSourceBinding,
  props: Record<string, string | number | boolean>,
): string {
  const entries = Object.entries(props);
  const attr = (name: string, v: string | number | boolean) =>
    v === true
      ? name
      : typeof v === 'string'
        ? `${name}="${v}"`
        : `${name}="${String(v)}"`;
  switch (binding) {
    case 'react':
      return `<WarDataList ${entries.map(([k, v]) => (typeof v === 'string' ? `${k}="${v}"` : `${k}={${String(v)}}`)).join(' ')} />`;
    case 'vue':
      return `<WarDataList ${entries.map(([k, v]) => (typeof v === 'string' ? `${k}="${v}"` : `:${k}="${String(v)}"`)).join(' ')} />`;
    case 'angular':
      return `<war-data-list ${entries.map(([k, v]) => (typeof v === 'string' ? `${k}="${v}"` : `[${k}]="${String(v)}"`)).join(' ')}></war-data-list>`;
    case 'svelte':
    case 'solid':
      return `<WarDataList ${entries.map(([k, v]) => (typeof v === 'string' ? `${k}="${v}"` : `${k}={${String(v)}}`)).join(' ')} />`;
    default:
      return `<war-data-list ${entries
        .map(([k, v]) =>
          attr(
            k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
            v,
          ),
        )
        .join(' ')}></war-data-list>`;
  }
}

export interface WarDataListBehaviourSpec {
  statement: string;
  given: string;
  when: string;
  then: string;
  test?: string;
}

/** Parses "Given ... When ... Then ..." statements (F18). */
export function parseBehaviourSpec(
  line: string,
  test?: string,
): WarDataListBehaviourSpec | undefined {
  const match = /^given\s+(.+?)\s*,?\s+when\s+(.+?)\s*,?\s+then\s+(.+)$/i.exec(
    line.trim(),
  );
  if (!match) return undefined;
  return {
    statement: line.trim(),
    given: match[1]!,
    when: match[2]!,
    then: match[3]!,
    test,
  };
}

export function verifiedBadge(
  specs: readonly WarDataListBehaviourSpec[],
  passing: ReadonlySet<string>,
): { verified: number; total: number; unlinked: string[] } {
  return {
    verified: specs.filter((s) => s.test && passing.has(s.test)).length,
    total: specs.length,
    unlinked: specs.filter((s) => !s.test).map((s) => s.statement),
  };
}

export const WAR_DATA_LIST_ERROR_CODES = {
  'WDL-E001': 'data source request failed',
  'WDL-E002': 'item render failed',
  'WDL-E003': 'invalid item key',
} as const;
export type WarDataListErrorCode = keyof typeof WAR_DATA_LIST_ERROR_CODES;

export interface WarDataListError {
  code: WarDataListErrorCode;
  message: string;
  cause?: unknown;
  itemKey?: PropertyKey;
}

export function createListError(
  code: WarDataListErrorCode,
  cause?: unknown,
  itemKey?: PropertyKey,
): WarDataListError {
  return { code, message: WAR_DATA_LIST_ERROR_CODES[code], cause, itemKey };
}

/** Runs a render function, converting a throw into a per-item error (F19). */
export function guardItem<T>(
  render: () => T,
  fallback: (error: WarDataListError) => T,
  onError: (error: WarDataListError) => void,
  itemKey?: PropertyKey,
): T {
  try {
    return render();
  } catch (cause) {
    const error = createListError('WDL-E002', cause, itemKey);
    onError(error);
    return fallback(error);
  }
}

export function summarizeMarks(
  measures: readonly { name: string; duration: number }[],
  budgets: Record<string, number> = {},
) {
  const byName: Record<string, { count: number; total: number; max: number }> =
    {};
  for (const m of measures) {
    if (!m.name.startsWith('war-datalist:')) continue;
    const slot = (byName[m.name] ??= { count: 0, total: 0, max: 0 });
    slot.count++;
    slot.total += m.duration;
    slot.max = Math.max(slot.max, m.duration);
  }
  const violations = Object.entries(budgets)
    .filter(([name, limit]) => (byName[name]?.max ?? 0) > limit)
    .map(([name]) => name);
  return { byName, violations, passed: violations.length === 0 };
}

export interface WarDataListScaffoldPlan {
  files: string[];
  commands: string[];
}

export function planScaffold(options: {
  template: 'basic' | 'virtualized' | 'server';
  binding: WarDataListSourceBinding;
  withTests?: boolean;
  noGit?: boolean;
}): WarDataListScaffoldPlan {
  const ext =
    options.binding === 'react' || options.binding === 'solid'
      ? 'tsx'
      : options.binding === 'vue'
        ? 'vue'
        : options.binding === 'svelte'
          ? 'svelte'
          : 'ts';
  const files = [
    'package.json',
    `src/app.${ext}`,
    `src/data-${options.template}.ts`,
  ];
  if (options.withTests) files.push('src/app.test.ts');
  const commands = options.noGit ? [] : ['git init'];
  commands.push('pnpm install');
  return { files, commands };
}
