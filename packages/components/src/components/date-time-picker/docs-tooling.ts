/** Documentation, typing, migration and compliance tooling for the date picker (pure). */
import { diffApi, type ApiSnapshot } from './testing-helpers.js';

export interface OptionSchema {
  name: string;
  type: string;
  default: unknown;
  docs: string;
  example: string;
}
export const PICKER_OPTIONS: OptionSchema[] = [
  {
    name: 'mode',
    type: "'single' | 'range' | 'multiple'",
    default: 'single',
    docs: 'Selection mode.',
    example: 'DATE-A05-F01',
  },
  {
    name: 'valueType',
    type: "'iso' | 'date' | 'epoch'",
    default: 'iso',
    docs: 'Shape of the value.',
    example: 'DATE-A01-F05',
  },
  {
    name: 'locale',
    type: 'string',
    default: 'en-US',
    docs: 'BCP 47 locale.',
    example: 'DATE-A02-F01',
  },
  {
    name: 'timeZone',
    type: 'string',
    default: 'UTC',
    docs: 'IANA zone for all date math.',
    example: 'DATE-A13-F01',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: false,
    docs: 'Disables the picker.',
    example: 'DATE-A01-F10',
  },
];
/** Knob schema generated from the option schema. */
export const knobFor = (
  o: OptionSchema,
): { name: string; control: 'boolean' | 'select' | 'text' } => ({
  name: o.name,
  control:
    typeof o.default === 'boolean'
      ? 'boolean'
      : o.type.includes('|')
        ? 'select'
        : 'text',
});
/** Only non-default props appear in the copied snippet. */
export function snippet(
  props: Record<string, unknown>,
  framework: 'html' | 'react' | 'vue' = 'html',
  schema = PICKER_OPTIONS,
): string {
  const changed = Object.entries(props).filter(
    ([k, v]) => schema.find((o) => o.name === k)?.default !== v,
  );
  const attr = ([k, v]: [string, unknown]) =>
    framework === 'react'
      ? typeof v === 'string'
        ? `${k}="${v}"`
        : `${k}={${JSON.stringify(v)}}`
      : typeof v === 'boolean'
        ? v
          ? k
          : ''
        : `${k}="${String(v)}"`;
  const tag = framework === 'html' ? 'war-date-picker' : 'WarDatePicker';
  return `<${tag}${changed.map((c) => ` ${attr(c)}`).join('')}></${tag}>`;
}
export const apiRows = (schema = PICKER_OPTIONS) =>
  schema.map((o) => ({ ...o, link: `#${o.example}` }));

export type ValueKind = 'iso' | 'date' | 'epoch';
/** Value adapters: the output type follows the chosen adapter. */
export function convertValue(
  iso: string,
  kind: ValueKind,
): string | Date | number {
  const t = Date.parse(`${iso}T00:00:00Z`);
  return kind === 'iso' ? iso : kind === 'date' ? new Date(t) : t;
}
/** Runtime counterpart of the mode-discriminated union. */
export function valueMatchesMode(
  mode: 'single' | 'range' | 'multiple',
  value: unknown,
): boolean {
  if (mode === 'single') return value === null || typeof value === 'string';
  if (mode === 'multiple')
    return Array.isArray(value) && value.every((v) => typeof v === 'string');
  return (
    !!value && typeof value === 'object' && 'start' in value && 'end' in value
  );
}

/** Event log keeps order and the payload keys of each event. */
export function createEventLog() {
  const entries: Array<{ n: number; name: string; keys: string[] }> = [];
  return {
    record(name: string, payload: Record<string, unknown>) {
      entries.push({
        n: entries.length + 1,
        name,
        keys: Object.keys(payload).sort(),
      });
    },
    get entries() {
      return entries;
    },
    order: () => entries.map((e) => e.name),
  };
}

export const ADAPTER_METHODS = [
  'startOfMonth',
  'endOfMonth',
  'addDays',
  'getDaysInMonth',
  'isBefore',
  'isAfter',
  'isSameDay',
  'format',
  'parse',
] as const;
/** An incomplete custom adapter is reported with the missing members. */
export const missingAdapterMethods = (
  adapter: Record<string, unknown>,
): string[] => ADAPTER_METHODS.filter((m) => typeof adapter[m] !== 'function');

export interface WarningEntry {
  code: string;
  message: string;
  fix: string;
}
export const PICKER_WARNINGS: WarningEntry[] = [
  {
    code: 'WDP001',
    message: 'Controlled and uncontrolled switch',
    fix: 'Pick value or defaultValue for the whole lifetime.',
  },
  {
    code: 'WDP002',
    message: 'Missing timeZone during SSR',
    fix: 'Pass an explicit IANA timeZone.',
  },
  {
    code: 'WDP003',
    message: 'minDate is after maxDate',
    fix: 'Swap the bounds.',
  },
  { code: 'WDP004', message: 'Unknown locale', fix: 'Use a valid BCP 47 tag.' },
];
export const warningLink = (
  code: string,
  base = '/docs/date-picker/warnings',
): string => `${base}#${code.toLowerCase()}`;
export const searchWarnings = (q: string): WarningEntry[] =>
  PICKER_WARNINGS.filter((w) =>
    `${w.code} ${w.message} ${w.fix}`.toLowerCase().includes(q.toLowerCase()),
  );

/** Executable checklist: each statement carries a predicate that runs against the live picker. */
export function runChecklist(
  items: Array<{ statement: string; check: () => boolean }>,
): { statement: string; pass: boolean }[] {
  return items.map((i) => ({ statement: i.statement, pass: i.check() }));
}
export const COMPILER_ERRORS = [
  {
    mistake: 'range value used as a string',
    diagnostic:
      "Type '{ start: string; end: string; }' is not assignable to type 'string'.",
    why: "mode 'range' narrows value to an object.",
  },
  {
    mistake: 'unknown valueType',
    diagnostic: "Type '\"timestamp\"' is not assignable to type 'ValueKind'.",
    why: 'valueType is a closed union.',
  },
];

/** Playground state in the URL fragment: no server needed. */
export const encodeState = (state: unknown): string =>
  `#s=${encodeURIComponent(btoa(encodeURIComponent(JSON.stringify(state))))}`;
export function decodeState(fragment: string): unknown {
  const m = /^#s=(.+)$/.exec(fragment);
  return m
    ? JSON.parse(decodeURIComponent(atob(decodeURIComponent(m[1]!))))
    : null;
}
/** Offline export: a minimal project (package.json, tsconfig, source). */
export function exportProject(
  name: string,
  source: string,
): Record<string, string> {
  return {
    'package.json': JSON.stringify(
      {
        name,
        private: true,
        type: 'module',
        dependencies: { '@warlockcode/warui': 'latest' },
      },
      null,
      2,
    ),
    'tsconfig.json': JSON.stringify(
      { compilerOptions: { target: 'ES2022', module: 'ESNext', strict: true } },
      null,
      2,
    ),
    'src/main.ts': source,
  };
}

export const NATIVE_DATE_MAP: Record<string, string> = {
  min: 'minDate',
  max: 'maxDate',
  value: 'value',
  required: 'required',
  name: 'name',
  disabled: 'disabled',
  step: 'not supported (use isDateDisabled)',
};
export const LIBRARY_PROPS: Record<string, Record<string, string>> = {
  'react-datepicker': {
    selected: 'value',
    onChange: 'onValueChange',
    minDate: 'minDate',
    dateFormat: 'inputFormat',
  },
  'vue-datepicker': {
    modelValue: 'value',
    format: 'inputFormat',
    'min-date': 'min-date',
  },
  flatpickr: {
    defaultDate: 'defaultValue',
    dateFormat: 'inputFormat',
    minDate: 'minDate',
    mode: 'mode',
  },
};
/** Compatibility aliases: canonical props plus a warning for every alias used. */
export function applyAliases(
  library: string,
  props: Record<string, unknown>,
  warn: (m: string) => void,
): Record<string, unknown> {
  const map = LIBRARY_PROPS[library] ?? {};
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(props)) {
    const canonical = map[k];
    if (canonical && canonical !== k) {
      warn(`Prop "${k}" is a ${library} alias; use "${canonical}".`);
      out[canonical] = v;
    } else out[k] = v;
  }
  return out;
}
/** Deprecation: warns once with replacement and removal version. */
export function createDeprecation(
  prop: string,
  replacement: string,
  removeIn: string,
  warn: (m: string) => void,
) {
  let warned = false;
  return (): void => {
    if (!warned) {
      warned = true;
      warn(
        `"${prop}" is deprecated, use "${replacement}". Removed in ${removeIn}.`,
      );
    }
  };
}
export function classifyChange(
  prev: ApiSnapshot,
  next: ApiSnapshot,
): 'major' | 'minor' | 'patch' {
  const d = diffApi(prev, next);
  return d.breaking.length ? 'major' : d.added.length ? 'minor' : 'patch';
}
/** Versioned docs: choose the newest version not above the requested one. */
export function pickDocsVersion(
  available: string[],
  requested: string,
): string | null {
  const num = (v: string) => v.split('.').map(Number);
  const cmp = (a: string, b: string) => {
    const [x, y] = [num(a), num(b)];
    for (let i = 0; i < 3; i++)
      if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
    return 0;
  };
  return (
    available
      .filter((v) => cmp(v, requested) <= 0)
      .sort(cmp)
      .pop() ?? null
  );
}
/** Typed harness verb: typeDate works through the input, not internal DOM. */
export const typeDate = (setInput: (text: string) => void, iso: string): void =>
  setInput(iso);

/** Wraps fetch and storage so a session can prove it made no network request and no storage write. */
export function createNetworkRecorder() {
  const requests: string[] = [];
  const writes: string[] = [];
  return {
    requests,
    writes,
    fetch: (url: string) => {
      requests.push(url);
      return Promise.resolve();
    },
    storage: {
      setItem: (k: string) => {
        writes.push(k);
      },
    },
    get clean(): boolean {
      return requests.length === 0 && writes.length === 0;
    },
  };
}
export const PICKER_LICENSE = {
  id: 'Apache-2.0',
  premiumTier: false,
  licenseKey: false,
};
export const PERMISSIVE_LICENSES = [
  'MIT',
  'Apache-2.0',
  'BSD-3-Clause',
  'ISC',
  'BSD-2-Clause',
];
export function checkLicenses(deps: Record<string, string>): string[] {
  return Object.entries(deps)
    .filter(([, l]) => !PERMISSIVE_LICENSES.includes(l))
    .map(([n, l]) => `${n} (${l})`);
}
/** Compatibility matrix cells expand to the check that produced them. */
export function runCompatMatrix(cells: Record<string, () => boolean>) {
  const rows = Object.entries(cells).map(([cell, check]) => ({
    cell,
    pass: check(),
  }));
  return { rows, allPass: rows.every((r) => r.pass) };
}
