import manifest from 'virtual:warui-element-manifest/war-combo-box';

interface Entry {
  name: string;
  description?: string;
  type?: { text?: string };
  default?: string;
  deprecated?: boolean | string;
  fieldName?: string;
  attribute?: string;
}
interface Declaration {
  tagName?: string;
  attributes?: Entry[];
  events?: Entry[];
  slots?: Entry[];
  cssProperties?: Entry[];
  members?: (Entry & { kind: string; privacy?: string; static?: boolean })[];
}

export type ApiKind = 'option' | 'event' | 'method' | 'slot' | 'css var';
export type Stability = 'stable' | 'experimental' | 'deprecated';

export interface ApiRow {
  kind: ApiKind;
  name: string;
  type: string;
  default: string;
  description: string;
  since: string;
  stability: Stability;
}

const EXPERIMENTAL =
  /^(sheet|popupMode|popupType|stateReducer|middleware|plugins|devtools|filterWorker|workerFactory|incremental|autoItemHeight|getOptionId)/;

function decl(): Declaration | undefined {
  for (const m of (manifest as { modules: { declarations?: Declaration[] }[] })
    .modules)
    for (const d of m.declarations ?? [])
      if (d.tagName === 'war-combo-box') return d;
  return undefined;
}

/** Every public option, event, method, slot and CSS variable of the combo box, from the manifest. */
export function apiRows(): ApiRow[] {
  const d = decl();
  if (!d) return [];
  const stability = (name: string, deprecated: unknown): Stability =>
    deprecated
      ? 'deprecated'
      : EXPERIMENTAL.test(name)
        ? 'experimental'
        : 'stable';
  const rows: ApiRow[] = [];
  const known = new Set<string>();
  for (const a of d.attributes ?? []) {
    const prop = a.fieldName ?? a.name;
    known.add(prop);
    rows.push({
      kind: 'option',
      name: a.name,
      type: a.type?.text ?? 'string',
      default: a.default ?? '',
      description: a.description ?? '',
      since: '0.1.0',
      stability: stability(prop, a.deprecated),
    });
  }
  for (const m of d.members ?? []) {
    if (m.static || m.privacy === 'private' || m.privacy === 'protected')
      continue;
    if (m.name.startsWith('_') || m.name.startsWith('#')) continue;
    if (m.kind === 'method')
      rows.push({
        kind: 'method',
        name: `${m.name}()`,
        type: 'method',
        default: '',
        description: m.description ?? '',
        since: '0.1.0',
        stability: stability(m.name, m.deprecated),
      });
    else if (m.kind === 'field' && !known.has(m.name) && !m.attribute)
      rows.push({
        kind: 'option',
        name: m.name,
        type: m.type?.text ?? 'unknown',
        default: m.default ?? '',
        description: m.description ?? '',
        since: '0.1.0',
        stability: stability(m.name, m.deprecated),
      });
  }
  for (const e of d.events ?? [])
    rows.push({
      kind: 'event',
      name: e.name,
      type: e.type?.text ?? 'CustomEvent',
      default: '',
      description: e.description ?? '',
      since: '0.1.0',
      stability: 'stable',
    });
  for (const s of d.slots ?? [])
    rows.push({
      kind: 'slot',
      name: s.name || '(default)',
      type: 'slot',
      default: '',
      description: s.description ?? '',
      since: '0.1.0',
      stability: 'stable',
    });
  for (const c of d.cssProperties ?? [])
    rows.push({
      kind: 'css var',
      name: c.name,
      type: 'css',
      default: c.default ?? '',
      description: c.description ?? '',
      since: '0.1.0',
      stability: 'stable',
    });
  return rows;
}

export function filterRows(
  rows: readonly ApiRow[],
  filter: {
    kind?: ApiKind | 'all';
    stability?: Stability | 'all';
    search?: string;
  },
): ApiRow[] {
  const q = (filter.search ?? '').trim().toLowerCase();
  return rows.filter(
    (r) =>
      (!filter.kind || filter.kind === 'all' || r.kind === filter.kind) &&
      (!filter.stability ||
        filter.stability === 'all' ||
        r.stability === filter.stability) &&
      (!q || `${r.name} ${r.description}`.toLowerCase().includes(q)),
  );
}

export type Syntax = 'html' | 'react' | 'vue' | 'angular';

const camel = (s: string) =>
  s.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

/** The exact syntax of one API entry in a framework, from the same row. */
export function syntaxOf(row: ApiRow, framework: Syntax): string {
  const bare = row.name.replace('()', '');
  switch (row.kind) {
    case 'option':
      return framework === 'html'
        ? `<war-combo-box ${bare}="…">`
        : framework === 'react'
          ? `<WarComboBox ${camel(bare)}={…} />`
          : framework === 'vue'
            ? `<WarComboBox :${bare}="…" />`
            : `<war-combo-box-angular [${camel(bare)}]="…">`;
    case 'event': {
      const short = bare.replace(/^war-/, '');
      const pascal = camel(short).replace(/^./, (c) => c.toUpperCase());
      return framework === 'html'
        ? `el.addEventListener('war-${short}', (e) => e.detail)`
        : framework === 'react'
          ? `<WarComboBox on${pascal}={(e) => e.detail} />`
          : framework === 'vue'
            ? `<WarComboBox @${short}="(e) => e.detail" />`
            : `<war-combo-box-angular (${camel(short)})="$event.detail">`;
    }
    case 'method':
      return framework === 'react'
        ? `ref.current.${bare}()`
        : framework === 'angular'
          ? `this.combo().nativeElement.${bare}()`
          : `el.${bare}()`;
    case 'slot':
      return framework === 'vue'
        ? `<template #${bare}>…</template>`
        : `<span slot="${bare}">…</span>`;
    default:
      return `${bare}: …;`;
  }
}

/** A configuration as `[name, value]` pairs, with values that equal the default left out. */
export type Config = readonly (readonly [string, string | boolean | number])[];

export function configSource(
  framework: Syntax,
  config: Config,
  defaults: Readonly<Record<string, unknown>> = {},
  options: { full?: boolean; typed?: boolean } = {},
): string {
  const used = config.filter(([k, v]) => options.full || defaults[k] !== v);
  const attr = ([k, v]: readonly [string, string | boolean | number]) => {
    const name =
      framework === 'react' || framework === 'angular' ? camel(k) : k;
    if (v === true) return framework === 'angular' ? `[${name}]="true"` : name;
    if (typeof v === 'string') return `${name}="${v}"`;
    return framework === 'html'
      ? `${k}="${String(v)}"`
      : framework === 'react'
        ? `${name}={${String(v)}}`
        : framework === 'vue'
          ? `:${k}="${String(v)}"`
          : `[${name}]="${String(v)}"`;
  };
  const tag = {
    html: 'war-combo-box',
    react: 'WarComboBox',
    vue: 'WarComboBox',
    angular: 'war-combo-box-angular',
  }[framework];
  const body = `<${tag}${used.map((e) => ` ${attr(e)}`).join('')}></${tag}>`;
  if (!options.typed) return body;
  return framework === 'react'
    ? `import { WarComboBox } from '@warlockcode/warui-react';\n\nexport const Field = (): JSX.Element => (\n  ${body}\n);`
    : framework === 'vue'
      ? `<script setup lang="ts">\nimport { WarComboBox } from '@warlockcode/warui-vue';\n</script>\n<template>\n  ${body}\n</template>`
      : framework === 'angular'
        ? `@Component({ standalone: true, imports: [WarComboBox], template: \`${body}\` })\nexport class Field {}`
        : body;
}

/** The files of a minimal runnable project for the chosen adapter. */
export function exportProject(
  framework: Syntax,
  config: Config,
): Record<string, string> {
  const body = configSource(framework, config, {}, { typed: true });
  if (framework === 'html')
    return {
      'index.html': `<!doctype html>\n<script type="module">import '@warlockcode/warui';</script>\n${body}\n`,
      'package.json': JSON.stringify(
        { private: true, dependencies: { '@warlockcode/warui': 'latest' } },
        null,
        2,
      ),
    };
  return {
    'src/Field.txt': body,
    'package.json': JSON.stringify(
      {
        private: true,
        dependencies: {
          '@warlockcode/warui': 'latest',
          [`@warlockcode/warui-${framework}`]: 'latest',
        },
      },
      null,
      2,
    ),
  };
}

/** Packs a share URL fragment from a configuration and reads it back. */
export function encodeConfig(config: Record<string, unknown>): string {
  const json = JSON.stringify(config);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

export function decodeConfig(
  text: string,
): Record<string, unknown> | undefined {
  try {
    const bin = atob(text.replaceAll('-', '+').replaceAll('_', '/'));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const value: unknown = JSON.parse(new TextDecoder().decode(bytes));
    return value && typeof value === 'object' && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : undefined;
  } catch {
    return undefined;
  }
}

/** The dataset presets of the playground; all deterministic. */
export function dataset(
  preset: 'small' | 'large' | 'grouped' | 'async' | 'rich',
): unknown[] {
  switch (preset) {
    case 'small':
      return ['Apple', 'Banana', 'Cherry'];
    case 'large':
      return Array.from({ length: 10_000 }, (_, i) => `Item ${i}`);
    case 'grouped':
      return Array.from({ length: 60 }, (_, i) => ({
        name: `Item ${i}`,
        group: `Group ${Math.floor(i / 10)}`,
      }));
    case 'rich':
      return ['Ana', 'Ben', 'Chen'].map((name, i) => ({
        name,
        email: `${name.toLowerCase()}@example.com`,
        status: i ? 'Away' : 'Online',
      }));
    default:
      return [];
  }
}

// ---- migration ----

export type Profile =
  'native select' | 'headless hook' | 'select replacement' | 'ui kit select';

export interface Mapping {
  from: string;
  to: string;
  note?: string;
}

export const MIGRATIONS: Record<Profile, readonly Mapping[]> = {
  'native select': [
    { from: '<option>', to: 'options', note: 'Plain strings or objects.' },
    { from: 'multiple', to: 'multiple' },
    { from: 'required', to: 'required' },
    {
      from: 'size',
      to: 'popup-max-height',
      note: 'WarComboBox filters as you type; select does not.',
    },
  ],
  'headless hook': [
    { from: 'items', to: 'options' },
    { from: 'itemToString', to: 'text-accessor' },
    { from: 'selectedItem', to: 'value' },
    { from: 'onSelectedItemChange', to: 'war-change' },
    { from: 'isOpen', to: 'popup-open', note: 'Controlled open state.' },
  ],
  'select replacement': [
    { from: 'data', to: 'options' },
    { from: 'allowClear', to: 'clearable' },
    { from: 'isMulti', to: 'multiple' },
    { from: 'onInputChange', to: 'war-filter-change' },
    {
      from: 'isSearchable',
      to: 'filter-mode',
      note: 'Set filter-mode="none" to turn filtering off.',
    },
  ],
  'ui kit select': [
    { from: 'options', to: 'options' },
    { from: 'placeholder', to: 'placeholder' },
    { from: 'disabled', to: 'disabled' },
    { from: 'loading', to: 'status' },
    { from: 'onChange', to: 'war-change' },
  ],
};

/** Converts a legacy JSON config into WarComboBox attributes using the profile's table. */
export function migrateConfig(
  profile: Profile,
  legacy: string,
): { attributes: Config; unmapped: string[]; error?: string } {
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(legacy) as Record<string, unknown>;
  } catch {
    return { attributes: [], unmapped: [], error: 'Not valid JSON' };
  }
  const map = new Map(MIGRATIONS[profile].map((m) => [m.from, m.to]));
  const attributes: [string, string | boolean | number][] = [];
  const unmapped: string[] = [];
  for (const [key, value] of Object.entries(data)) {
    const to = map.get(key);
    if (!to) unmapped.push(key);
    else if (
      typeof value === 'string' ||
      typeof value === 'boolean' ||
      typeof value === 'number'
    )
      attributes.push([to, value]);
  }
  return { attributes, unmapped };
}

// ---- codemod ----

export interface Codemod {
  id: string;
  title: string;
  rules: readonly { from: RegExp; to: string; report: string }[];
}

export const CODEMODS: readonly Codemod[] = [
  {
    id: 'v1-to-v2',
    title: 'Rename deprecated props and events',
    rules: [
      { from: /\bitems=/g, to: 'options=', report: 'items -> options' },
      {
        from: /\bselected-item=/g,
        to: 'value=',
        report: 'selected-item -> value',
      },
      {
        from: /\bwar-select\b/g,
        to: 'war-change',
        report: 'war-select -> war-change',
      },
      {
        from: /\bshow-clear\b/g,
        to: 'clearable',
        report: 'show-clear -> clearable',
      },
    ],
  },
];

export interface CodemodResult {
  output: string;
  changes: { rule: string; count: number }[];
  diff: { line: number; before: string; after: string }[];
}

export function runCodemod(id: string, input: string): CodemodResult {
  const mod = CODEMODS.find((c) => c.id === id);
  if (!mod) throw new Error(`Unknown codemod ${id}`);
  let output = input;
  const changes: { rule: string; count: number }[] = [];
  for (const rule of mod.rules) {
    const count = (output.match(rule.from) ?? []).length;
    if (count) changes.push({ rule: rule.report, count });
    output = output.replace(rule.from, rule.to);
  }
  const a = input.split('\n');
  const b = output.split('\n');
  const diff = a.flatMap((before, i) =>
    before === b[i] ? [] : [{ line: i + 1, before, after: b[i] ?? '' }],
  );
  return { output, changes, diff };
}

// ---- changelog ----

export type ChangeType =
  'added' | 'changed' | 'deprecated' | 'removed' | 'fixed' | 'security';
export interface ChangeEntry {
  version: string;
  type: ChangeType;
  api: string;
  text: string;
  scenario?: string;
}

export const CHANGELOG: readonly ChangeEntry[] = [
  {
    version: '0.1.0',
    type: 'added',
    api: 'options',
    text: 'Initial combo box with filtering.',
  },
  {
    version: '0.2.0',
    type: 'added',
    api: 'multiple',
    text: 'Multiple selection with chips.',
    scenario: 'sel-multiple',
  },
  {
    version: '0.3.0',
    type: 'added',
    api: 'virtual-scroll',
    text: 'Virtualized lists.',
  },
  {
    version: '0.4.0',
    type: 'changed',
    api: 'filter-mode',
    text: 'contains is the default match.',
    scenario: 'sel-filter',
  },
  {
    version: '0.5.0',
    type: 'deprecated',
    api: 'items',
    text: 'items is replaced by options; run the v1-to-v2 codemod.',
  },
  {
    version: '0.6.0',
    type: 'fixed',
    api: 'aria-activedescendant',
    text: 'Points at the highlighted option after scrolling.',
    scenario: 'aria-activedescendant',
  },
  { version: '1.0.0', type: 'removed', api: 'items', text: 'items removed.' },
];

/** Semver impact of a change type. */
export function impactOf(type: ChangeType): 'major' | 'minor' | 'patch' {
  if (type === 'removed') return 'major';
  if (type === 'added' || type === 'deprecated' || type === 'changed')
    return 'minor';
  return 'patch';
}

const parts = (v: string) => v.split('.').map(Number);
export function compareVersions(a: string, b: string): number {
  const [x, y] = [parts(a), parts(b)];
  for (let i = 0; i < 3; i += 1)
    if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
  return 0;
}

export function changesBetween(
  from: string,
  to: string,
  filter: { type?: ChangeType | 'all'; api?: string } = {},
): ChangeEntry[] {
  return CHANGELOG.filter(
    (c) =>
      compareVersions(c.version, from) > 0 &&
      compareVersions(c.version, to) <= 0 &&
      (!filter.type || filter.type === 'all' || c.type === filter.type) &&
      (!filter.api || c.api.includes(filter.api)),
  );
}

/** The release number a range of changes requires, by the strictest impact. */
export function requiredBump(
  entries: readonly ChangeEntry[],
): 'major' | 'minor' | 'patch' | 'none' {
  const impacts = entries.map((e) => impactOf(e.type));
  return impacts.includes('major')
    ? 'major'
    : impacts.includes('minor')
      ? 'minor'
      : impacts.includes('patch')
        ? 'patch'
        : 'none';
}
