/* Documentation, conformance and test-matrix helpers for WarTextBox (planned TEXT-A09/A12/A13/A14 features). */

// TEXT-A09-F19 / F20: screen-reader matrix
export type WarTextBoxReaderStatus = 'pass' | 'partial' | 'known issue';
export interface WarTextBoxReaderRow {
  scenario: string;
  reader: 'NVDA' | 'JAWS' | 'VoiceOver' | 'TalkBack';
  platform: 'Windows' | 'macOS' | 'iOS' | 'Android';
  browser: string;
  mode: 'browse' | 'focus' | 'touch' | 'keyboard';
  speech: string;
  status: WarTextBoxReaderStatus;
  verified: string;
  testId: string;
}
export const warTextBoxReaderScenarios = [
  'Basic labelled field',
  'Field with error',
  'Password with reveal toggle',
] as const;
const row = (
  scenario: string,
  reader: WarTextBoxReaderRow['reader'],
  platform: WarTextBoxReaderRow['platform'],
  browser: string,
  mode: WarTextBoxReaderRow['mode'],
  speech: string,
  status: WarTextBoxReaderStatus,
): WarTextBoxReaderRow => ({
  scenario,
  reader,
  platform,
  browser,
  mode,
  speech,
  status,
  verified: 'unverified',
  testId: `sr-${reader}-${scenario}`.toLowerCase().replace(/\s+/g, '-'),
});
export const warTextBoxReaderMatrix: readonly WarTextBoxReaderRow[] = [
  row(
    'Basic labelled field',
    'NVDA',
    'Windows',
    'Firefox',
    'focus',
    'Name, edit, blank',
    'pass',
  ),
  row(
    'Basic labelled field',
    'NVDA',
    'Windows',
    'Chrome',
    'browse',
    'Name, edit, blank',
    'pass',
  ),
  row(
    'Basic labelled field',
    'JAWS',
    'Windows',
    'Chrome',
    'focus',
    'Name, edit',
    'partial',
  ),
  row(
    'Field with error',
    'NVDA',
    'Windows',
    'Firefox',
    'focus',
    'Name, edit, invalid entry, error text',
    'pass',
  ),
  row(
    'Field with error',
    'JAWS',
    'Windows',
    'Chrome',
    'focus',
    'Name, edit, invalid entry',
    'known issue',
  ),
  row(
    'Password with reveal toggle',
    'VoiceOver',
    'macOS',
    'Safari',
    'keyboard',
    'Password, secure edit text, Show password, button',
    'pass',
  ),
  row(
    'Password with reveal toggle',
    'VoiceOver',
    'iOS',
    'Safari',
    'touch',
    'Password, secure text field; swipe: field then toggle',
    'pass',
  ),
  row(
    'Password with reveal toggle',
    'TalkBack',
    'Android',
    'Chrome',
    'touch',
    'Password, edit box; swipe: field then toggle',
    'partial',
  ),
  row(
    'Basic labelled field',
    'TalkBack',
    'Android',
    'Chrome',
    'touch',
    'Name, edit box',
    'pass',
  ),
];
export function warTextBoxFilterReaderMatrix(
  filter: {
    scenario?: string;
    reader?: string;
    platform?: string;
    browser?: string;
    mode?: string;
  } = {},
  rows: readonly WarTextBoxReaderRow[] = warTextBoxReaderMatrix,
): WarTextBoxReaderRow[] {
  return rows.filter((r) =>
    (
      Object.entries(filter) as [
        keyof WarTextBoxReaderRow,
        string | undefined,
      ][]
    ).every(([k, v]) => !v || r[k] === v),
  );
}

// TEXT-A12-F11 / F14: feature bundle and budgets (sizes are declared budgets, not measurements)
export const warTextBoxModuleBytes = {
  core: { min: 14200, gzip: 5100, brotli: 4600 },
  mask: { min: 3100, gzip: 1300, brotli: 1150 },
  counter: { min: 900, gzip: 420, brotli: 380 },
  validators: { min: 2300, gzip: 950, brotli: 860 },
} as const;
export type WarTextBoxModule = keyof typeof warTextBoxModuleBytes;
export function warTextBoxBundle(
  selected: readonly Exclude<WarTextBoxModule, 'core'>[],
  compression: 'gzip' | 'brotli' = 'gzip',
) {
  const modules: WarTextBoxModule[] = ['core', ...selected];
  const bytes = modules.reduce(
    (sum, m) => sum + warTextBoxModuleBytes[m][compression],
    0,
  );
  const named = selected.map((m) => `with${m[0]!.toUpperCase()}${m.slice(1)}`);
  const imports = ['WarTextBox', ...named].join(', ');
  return {
    modules,
    bytes,
    snippet: `import { ${imports} } from '@warlockcode/warui/text-box';`,
    features: selected,
  };
}
export interface WarTextBoxBudgetEntry {
  entry: string;
  budget: number;
  size: number;
}
export function warTextBoxBudgetReport(
  entries: readonly WarTextBoxBudgetEntry[],
) {
  return entries.map((e) => ({
    ...e,
    headroom: e.budget - e.size,
    ratio: e.size / e.budget,
    ok: e.size <= e.budget,
  }));
}

// TEXT-A13-F08/F12/F13/F14: framework form integration shape
export interface WarTextBoxFieldEvent {
  target: { name: string; value: string };
  type: string;
}
export function warTextBoxFieldEvent(
  name: string,
  detail: { value: string },
  type = 'change',
): WarTextBoxFieldEvent {
  return { target: { name, value: detail.value }, type };
}
/** Binds `war-value-change` to a setter and returns the disposer (Svelte action / Vue directive shape). */
export function warTextBoxBindValue(
  el: EventTarget & { value?: string },
  set: (value: string) => void,
): { update(value: string): void; destroy(): void } {
  let applying = false;
  const handler = (e: Event): void => {
    if (!applying) set((e as CustomEvent<{ value: string }>).detail.value);
  };
  el.addEventListener('war-value-change', handler);
  return {
    update(value) {
      if (el.value !== value) {
        applying = true;
        el.value = value;
        applying = false;
      }
    },
    destroy() {
      el.removeEventListener('war-value-change', handler);
    },
  };
}
export function warTextBoxFormState(initial: Record<string, string>) {
  const values = { ...initial };
  const touched = new Set<string>();
  const errors: Record<string, string> = {};
  return {
    values,
    touched,
    errors,
    change(name: string, value: string) {
      values[name] = value;
    },
    blur(name: string) {
      touched.add(name);
    },
    validate(rules: Record<string, (v: string) => string>) {
      for (const [k, rule] of Object.entries(rules)) {
        const m = rule(values[k] ?? '');
        if (m) errors[k] = m;
        else delete errors[k];
      }
      return Object.keys(errors).length === 0;
    },
    dirty: () => Object.keys(values).filter((k) => values[k] !== initial[k]),
    visibleErrors: () =>
      Object.fromEntries(
        Object.entries(errors).filter(([k]) => touched.has(k)),
      ),
    reset() {
      Object.assign(values, initial);
      touched.clear();
      for (const k of Object.keys(errors)) delete errors[k];
    },
  };
}

// TEXT-A13-F11: adapter type snippets
export type WarTextBoxAdapter =
  'react' | 'angular' | 'vue' | 'svelte' | 'blazor';
export function warTextBoxTypeSnippet(
  adapter: WarTextBoxAdapter,
  wrong: boolean,
): { code: string; diagnostic: string | null } {
  const value = wrong ? '42' : "'Ada'";
  const code: Record<WarTextBoxAdapter, string> = {
    react: `<WarTextBox label="Name" value={${value}} />`,
    angular: `<war-text-box-angular label="Name" [value]="${value}" />`,
    vue: `<WarTextBox label="Name" :value="${value}" />`,
    svelte: `<WarTextBox label="Name" value={${value}} />`,
    blazor: `<WarTextBox Label="Name" Value="@(${value})" />`,
  };
  return {
    code: code[adapter],
    diagnostic: wrong
      ? `Type 'number' is not assignable to type 'string'.`
      : null,
  };
}

// TEXT-A13-F19: SSR hydration with early input
export function warTextBoxPreserveEarlyInput(
  el: { value: string },
  typedBeforeHydration: string,
  policy: 'adopt-dom' | 'prefer-state' = 'adopt-dom',
): string {
  if (policy === 'adopt-dom' && typedBeforeHydration !== '')
    el.value = typedBeforeHydration;
  return el.value;
}

// TEXT-A13-F21: conformance scenario diff
export interface WarTextBoxScenarioResult {
  adapter: string;
  events: readonly string[];
  value: string;
}
export function warTextBoxScenarioDiff(
  results: readonly WarTextBoxScenarioResult[],
): { adapter: string; difference: string }[] {
  const [ref, ...rest] = results;
  if (!ref) return [];
  const out: { adapter: string; difference: string }[] = [];
  for (const r of rest) {
    if (r.value !== ref.value)
      out.push({
        adapter: r.adapter,
        difference: `value ${JSON.stringify(r.value)} != ${JSON.stringify(ref.value)}`,
      });
    else {
      const i = ref.events.findIndex((e, k) => e !== r.events[k]);
      if (i >= 0 || r.events.length !== ref.events.length)
        out.push({
          adapter: r.adapter,
          difference: `event[${Math.max(i, 0)}] ${r.events[Math.max(i, 0)] ?? 'missing'} != ${ref.events[Math.max(i, 0)] ?? 'missing'}`,
        });
    }
  }
  return out;
}

// TEXT-A14-F08: paste/composition recipe
export function warTextBoxPasteRecipe(
  current: string,
  pasted: string,
  options: { maxLength?: number; trim?: boolean } = {},
): { value: string; truncated: boolean } {
  const text = options.trim ? pasted.trim() : pasted;
  const room =
    options.maxLength === undefined
      ? text.length
      : Math.max(0, options.maxLength - current.length);
  return {
    value: current + text.slice(0, room),
    truncated: text.length > room,
  };
}
/** Collapses composition updates: the value change is only reported after compositionend. */
export function warTextBoxCompositionLog(
  steps: readonly { type: 'start' | 'update' | 'end'; data?: string }[],
): string[] {
  const log: string[] = [];
  let composing = false;
  for (const s of steps) {
    if (s.type === 'start') {
      composing = true;
      log.push('compositionstart');
    } else if (s.type === 'update') log.push('compositionupdate');
    else {
      composing = false;
      log.push('compositionend', `valueChange ${s.data ?? ''}`);
    }
  }
  return composing ? [...log, 'pending'] : log;
}

// TEXT-A14-F10 / F11 / F13: state matrix manifest, pixel diff, axe outcomes
export interface WarTextBoxMatrixCell {
  id: string;
  config: Record<string, string | boolean>;
}
export function warTextBoxStateMatrix(
  axes: Readonly<Record<string, readonly (string | boolean)[]>>,
): WarTextBoxMatrixCell[] {
  let cells: Record<string, string | boolean>[] = [{}];
  for (const [k, values] of Object.entries(axes))
    cells = cells.flatMap((c) => values.map((v) => ({ ...c, [k]: v })));
  return cells.map((config) => ({
    id: Object.entries(config)
      .map(([k, v]) => `${k}-${String(v)}`)
      .join('_'),
    config,
  }));
}
export const warTextBoxStateAxes = {
  size: ['sm', 'md', 'lg'],
  invalid: [false, true],
  disabled: [false, true],
  clearable: [false, true],
} as const;
export const warTextBoxEnvironmentAxes = {
  theme: ['light', 'dark'],
  dir: ['ltr', 'rtl'],
  density: ['compact', 'standard', 'comfortable'],
  forcedColors: [false, true],
  zoom: ['100', '200'],
} as const;
export function warTextBoxPixelDiff(
  a: ArrayLike<number>,
  b: ArrayLike<number>,
  threshold = 0,
): { percent: number; failing: boolean } {
  const n = Math.max(a.length, b.length) / 4;
  let diff = 0;
  for (let i = 0; i < Math.max(a.length, b.length); i += 4)
    for (let c = 0; c < 4; c++)
      if ((a[i + c] ?? -1) !== (b[i + c] ?? -2)) {
        diff++;
        break;
      }
  const ratio = n === 0 ? 0 : diff / n;
  return {
    percent: Math.round(ratio * 10000) / 100,
    failing: ratio > threshold,
  };
}
export interface WarTextBoxAxeOutcome {
  cell: string;
  rule: string;
  node: string;
  exception?: { reason: string; issue: string };
}
export function warTextBoxAxeReport(
  outcomes: readonly WarTextBoxAxeOutcome[],
  showExceptions = false,
) {
  return [...outcomes]
    .filter((o) => showExceptions || !o.exception)
    .sort((a, b) => Number(!!a.exception) - Number(!!b.exception));
}
export const warTextBoxAxeAdvice: Readonly<Record<string, string>> = {
  label: 'Set the label property or provide aria-label.',
  'aria-valid-attr-value':
    'aria-describedby must reference existing ids; use helperText or errorText instead of custom ids.',
  'color-contrast': 'Use theme tokens that meet 4.5:1 (see textBoxContrast).',
};
export const warTextBoxAxeRuleSets = [
  'wcag2a',
  'wcag2aa',
  'wcag21aa',
  'wcag22aa',
] as const;
export function warTextBoxSabotage(
  kind: 'label' | 'describedby' | 'contrast',
): { rule: string; node: string; advice: string } {
  const rule =
    kind === 'label'
      ? 'label'
      : kind === 'describedby'
        ? 'aria-valid-attr-value'
        : 'color-contrast';
  return { rule, node: 'input', advice: warTextBoxAxeAdvice[rule]! };
}

// TEXT-A14-F16: playground source + share URL
export function warTextBoxPlaygroundSource(
  props: Readonly<Record<string, string | number | boolean>>,
  defaults: Readonly<Record<string, string | number | boolean>>,
  framework: 'html' | 'react' = 'html',
): string {
  const entries = Object.entries(props).filter(([k, v]) => defaults[k] !== v);
  if (framework === 'react')
    return `<WarTextBox${entries.map(([k, v]) => (typeof v === 'string' ? ` ${k}="${v}"` : ` ${k}={${String(v)}}`)).join('')} />`;
  const kebab = (k: string): string =>
    k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  return `<war-text-box${entries.map(([k, v]) => (v === true ? ` ${kebab(k)}` : ` ${kebab(k)}="${String(v)}"`)).join('')}></war-text-box>`;
}
export const warTextBoxPlaygroundEncode = (
  props: Readonly<Record<string, string | number | boolean>>,
): string => encodeURIComponent(JSON.stringify(props));
export function warTextBoxPlaygroundDecode(
  hash: string,
): Record<string, string | number | boolean> {
  try {
    const v: unknown = JSON.parse(decodeURIComponent(hash));
    return v !== null && typeof v === 'object' && !Array.isArray(v)
      ? (v as Record<string, string | number | boolean>)
      : {};
  } catch {
    return {};
  }
}

// TEXT-A14-F19: migration mapping
export const warTextBoxMigrationMap: Readonly<
  Record<string, { to: string; note?: string }>
> = {
  onChange: {
    to: 'onValueChange',
    note: 'Receives { value }, not an event; read detail.value.',
  },
  helperText: { to: 'helperText' },
  error: { to: 'invalid', note: 'Boolean flag; put the message in errorText.' },
  errorMessage: { to: 'errorText' },
  maxlength: { to: 'maxLength' },
  readOnly: { to: 'readonly' },
  clearButton: { to: 'clearable' },
  'data-testid': { to: 'testId' },
};
export function warTextBoxMigrate(props: Readonly<Record<string, unknown>>) {
  const config: Record<string, unknown> = {};
  const differences: string[] = [];
  const unknown: string[] = [];
  for (const [k, v] of Object.entries(props)) {
    const rule = warTextBoxMigrationMap[k];
    if (!rule) {
      unknown.push(k);
      continue;
    }
    config[rule.to] = v;
    if (rule.note) differences.push(`${k} -> ${rule.to}: ${rule.note}`);
  }
  return { config, differences, unknown };
}

// TEXT-A14-F21: changelog + deprecation lifecycle
export interface WarTextBoxChangelogEntry {
  version: string;
  category: 'added' | 'changed' | 'deprecated' | 'removed' | 'fixed';
  text: string;
  stability?: 'stable' | 'experimental';
}
export const warTextBoxChangelog: readonly WarTextBoxChangelogEntry[] = [
  {
    version: '0.3.0',
    category: 'deprecated',
    text: 'maxlength alias is deprecated; use maxLength.',
  },
  {
    version: '0.2.0',
    category: 'added',
    text: 'counter modes and locator helper',
    stability: 'stable',
  },
  {
    version: '0.1.0',
    category: 'added',
    text: 'initial release',
    stability: 'stable',
  },
];
const versionKey = (v: string): number[] => v.split('.').map(Number);
export function warTextBoxFilterChangelog(
  entries: readonly WarTextBoxChangelogEntry[],
  range: { from?: string; to?: string } = {},
  category?: string,
) {
  const cmp = (a: string, b: string): number => {
    const x = versionKey(a),
      y = versionKey(b);
    for (let i = 0; i < 3; i++)
      if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
    return 0;
  };
  return entries.filter(
    (e) =>
      (!range.from || cmp(e.version, range.from) >= 0) &&
      (!range.to || cmp(e.version, range.to) <= 0) &&
      (!category || e.category === category),
  );
}
export const warTextBoxDeprecations: Readonly<
  Record<string, { replacement: string; removal: string; code: string }>
> = {
  maxlength: {
    replacement: 'maxLength',
    removal: '1.0.0',
    code: 'WAR-TEXT-DEP-MAXLENGTH',
  },
};
const warned = new Set<string>();
export function warTextBoxResolveDeprecated(
  props: Readonly<Record<string, unknown>>,
  warn: (message: string) => void,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(props)) {
    const d = warTextBoxDeprecations[k];
    if (!d) {
      out[k] = v;
      continue;
    }
    if (!warned.has(k)) {
      warned.add(k);
      warn(
        `${d.code}: "${k}" is deprecated, use "${d.replacement}" (removed in ${d.removal})`,
      );
    }
    if (!(d.replacement in props)) out[d.replacement] = v;
  }
  return out;
}
export function warTextBoxResetDeprecationWarnings(): void {
  warned.clear();
}
