/** Developer-experience helpers for the range picker: docs, warnings, codemods (DATE-A26). */
import type { RangeMachine } from './range-headless.js';
import type { IsoRange } from './range-tools-core.js';
import { orderRange, parseIso } from './range-tools-core.js';

export type SourceFlavor =
  'html' | 'react' | 'vue' | 'angular' | 'svelte' | 'solid';

/** F02: runtime guard for the typed value model. */
export function isRangeValue(v: unknown): v is IsoRange {
  if (!v || typeof v !== 'object') return false;
  const { start, end } = v as IsoRange;
  return (
    (start === undefined || parseIso(start) !== undefined) &&
    (end === undefined || parseIso(end) !== undefined)
  );
}

/** F03: event catalog and a log line formatter. */
export const rangeEventCatalog: Record<string, string> = {
  'war-change': 'IsoRange',
  'war-commit': 'IsoRange',
  'war-open': 'void',
};
export const formatEventLine = (type: string, detail: unknown): string =>
  `${type}<${rangeEventCatalog[type] ?? 'unknown'}> ${JSON.stringify(detail)}`;

export interface OptionDoc {
  name: string;
  description?: string;
  default?: string;
  since?: string;
  deprecated?: string;
}
export const rangeOptionDocs: OptionDoc[] = [
  {
    name: 'selection',
    description: 'Selection model.',
    default: "'single'",
    since: '1.0',
  },
  {
    name: 'display',
    description: 'Inline or popup rendering.',
    default: "'inline'",
    since: '1.0',
  },
  {
    name: 'locale',
    description: 'BCP 47 locale.',
    default: "'en-US'",
    since: '1.0',
  },
  {
    name: 'rangeLengthMin',
    description: 'Minimum days in a range.',
    default: 'undefined',
    since: '1.1',
  },
  {
    name: 'showWeekNumbers',
    description: 'Show ISO week numbers.',
    default: 'false',
    since: '1.2',
    deprecated: 'weekNumbers',
  },
];

/** F04: share of options with description, default and since. */
export function docCoverage(docs: readonly OptionDoc[]): {
  percent: number;
  missing: string[];
} {
  const missing = docs
    .filter((d) => !d.description || !d.default || !d.since)
    .map((d) => d.name);
  return {
    percent: Math.round(((docs.length - missing.length) / docs.length) * 100),
    missing,
  };
}

/** F05: markdown reference and the options the live example does not exercise. */
export const apiReference = (docs: readonly OptionDoc[]): string =>
  docs
    .map(
      (d) =>
        `| ${d.name} | ${d.default ?? ''} | ${d.since ?? ''} | ${d.description ?? ''} |`,
    )
    .join('\n');
export const unsyncedOptions = (
  docs: readonly OptionDoc[],
  live: Record<string, unknown>,
): string[] => Object.keys(live).filter((k) => !docs.some((d) => d.name === k));

/** F06/F07: source generated from props, in each flavor. */
const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
export function sourceFor(
  props: Record<string, unknown>,
  flavor: SourceFlavor = 'html',
): string {
  const attrs = Object.entries(props).map(([k, v]) => {
    const text = typeof v === 'string';
    if (flavor === 'html')
      return typeof v === 'boolean'
        ? v
          ? kebab(k)
          : ''
        : `${kebab(k)}="${String(v)}"`;
    if (text) return `${flavor === 'angular' ? kebab(k) : k}="${v}"`;
    const wrap =
      flavor === 'angular'
        ? ['[', ']']
        : flavor === 'vue'
          ? [':', '']
          : ['', ''];
    const body =
      flavor === 'react' || flavor === 'solid' || flavor === 'svelte'
        ? `{${JSON.stringify(v)}}`
        : `"${JSON.stringify(v)}"`;
    return `${wrap[0]}${flavor === 'angular' ? kebab(k) : k}${wrap[1]}=${body}`;
  });
  const tag =
    flavor === 'react' ||
    flavor === 'solid' ||
    flavor === 'svelte' ||
    flavor === 'vue'
      ? 'WarDateTimePicker'
      : 'war-date-time-picker';
  return `<${tag} ${attrs.filter(Boolean).join(' ')}></${tag}>`;
}

/** F08/F09: playground and deep links carry state in the URL fragment. */
export function encodeState(state: Record<string, unknown>): string {
  return btoa(unescape(encodeURIComponent(JSON.stringify(state))))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}
export function decodeState(
  token: string,
): Record<string, unknown> | undefined {
  try {
    const b64 = token.replace(/-/g, '+').replace(/_/g, '/');
    const v = JSON.parse(decodeURIComponent(escape(atob(b64)))) as unknown;
    return v && typeof v === 'object'
      ? (v as Record<string, unknown>)
      : undefined;
  } catch {
    return undefined;
  }
}
export const playgroundUrl = (
  base: string,
  props: Record<string, unknown>,
): string => `${base}#state=${encodeState(props)}`;

/** F10: executable checklist. */
export function runChecklist(
  items: readonly { label: string; check: () => boolean }[],
) {
  return items.map((i) => ({
    label: i.label,
    passed: (() => {
      try {
        return i.check();
      } catch {
        return false;
      }
    })(),
  }));
}

/** F11/F12/F14: dev-mode validation with a stable warning catalog. */
export const warningCatalog: Record<string, string> = {
  W001: 'min is after max',
  W002: 'range length minimum exceeds maximum',
  W003: 'value is not an ISO date',
  W004: 'unknown option',
  W005: 'deprecated option',
};
export interface DevWarning {
  code: keyof typeof warningCatalog;
  option: string;
  hint?: string;
}
export function validateOptions(
  options: Record<string, unknown>,
  docs: readonly OptionDoc[] = rangeOptionDocs,
): DevWarning[] {
  const out: DevWarning[] = [];
  const { min, max, rangeLengthMin, rangeLengthMax } = options as Record<
    string,
    string | number | undefined
  >;
  if (typeof min === 'string' && typeof max === 'string' && min > max)
    out.push({ code: 'W001', option: 'min' });
  if (
    typeof rangeLengthMin === 'number' &&
    typeof rangeLengthMax === 'number' &&
    rangeLengthMin > rangeLengthMax
  )
    out.push({ code: 'W002', option: 'rangeLengthMin' });
  for (const k of ['min', 'max'])
    if (typeof options[k] === 'string' && !parseIso(options[k]))
      out.push({ code: 'W003', option: k });
  for (const k of Object.keys(options)) {
    const d = docs.find((x) => x.name === k);
    if (d?.deprecated)
      out.push({ code: 'W005', option: k, hint: `use ${d.deprecated}` });
  }
  return out;
}

/** F13: closest known option name. */
export function suggestOption(
  name: string,
  known: readonly string[],
): string | undefined {
  const dist = (a: string, b: string) => {
    const row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      let prev = row[0]!;
      row[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const tmp = row[j]!;
        row[j] = Math.min(
          row[j]! + 1,
          row[j - 1]! + 1,
          prev + (a[i - 1] === b[j - 1] ? 0 : 1),
        );
        prev = tmp;
      }
    }
    return row[b.length]!;
  };
  const best = known
    .map((k) => [k, dist(name.toLowerCase(), k.toLowerCase())] as const)
    .sort((a, b) => a[1] - b[1])[0];
  return best && best[1] <= 2 ? best[0] : undefined;
}
export const unknownOptions = (
  options: Record<string, unknown>,
  known: readonly string[],
): { option: string; suggestion?: string }[] =>
  Object.keys(options)
    .filter((k) => !known.includes(k))
    .map((option) => ({ option, suggestion: suggestOption(option, known) }));

/** F15: debug snapshot of a machine. */
export function debugSnapshot(machine: RangeMachine) {
  const s = machine.getState();
  return {
    ...s,
    phase: s.anchor ? 'selecting-end' : s.value.start ? 'complete' : 'idle',
  };
}

/** F16: two native date inputs become one range value. */
export function migratePairedInputs(
  startValue: string,
  endValue: string,
): IsoRange {
  if (!parseIso(startValue) || !parseIso(endValue)) return {};
  return orderRange(startValue, endValue);
}

/** F17: renames from common picker APIs. */
export const optionRenames: Record<string, string> = {
  startDate: 'defaultValue.start',
  endDate: 'defaultValue.end',
  minDate: 'min',
  maxDate: 'max',
  numberOfMonths: 'monthsVisible',
};
export function migrateOptions(old: Record<string, unknown>) {
  const migrated: Record<string, unknown> = {};
  const manual: string[] = [];
  for (const [k, v] of Object.entries(old)) {
    const to = optionRenames[k];
    if (to && !to.includes('.')) migrated[to] = v;
    else if (to) {
      const [head, tail] = to.split('.') as [string, string];
      migrated[head] = {
        ...((migrated[head]) ?? {}),
        [tail]: v,
      };
    } else manual.push(k);
  }
  return { migrated, manual };
}

/** F18: typed adapter selection. */
export const dateAdapters = [
  'native',
  'date-fns',
  'luxon',
  'temporal',
] as const;
export type DateAdapterName = (typeof dateAdapters)[number];
export const selectAdapter = (name: string): DateAdapterName =>
  (dateAdapters as readonly string[]).includes(name)
    ? (name as DateAdapterName)
    : 'native';

/** F19/F20: codemod with a report and manual-review markers. */
export function runCodemod(
  source: string,
  renames: Record<string, string> = optionRenames,
) {
  let changes = 0;
  const manual: number[] = [];
  const lines = source.split('\n').map((line, i) => {
    let out = line;
    for (const [from, to] of Object.entries(renames)) {
      if (to.includes('.')) {
        if (new RegExp(`\\b${from}\\b`).test(out)) {
          manual.push(i + 1);
          out = `${out} /* TODO(war-range): move ${from} to ${to} */`;
        }
      } else if (new RegExp(`\\b${from}\\b`).test(out)) {
        out = out.replace(new RegExp(`\\b${from}\\b`, 'g'), to);
        changes++;
      }
    }
    return out;
  });
  return {
    output: lines.join('\n'),
    report: { changes, manualReview: manual },
  };
}

/** F21: finds network calls and checks dependency licences. */
export function findNetworkCalls(source: string): string[] {
  return [
    'fetch',
    'XMLHttpRequest',
    'sendBeacon',
    'WebSocket',
    'EventSource',
  ].filter((n) => new RegExp(`\\b${n}\\b`).test(source));
}
export function disallowedLicenses(
  deps: Record<string, string>,
  allowed: readonly string[] = ['MIT', 'ISC', 'Apache-2.0', 'BSD-3-Clause'],
): string[] {
  return Object.entries(deps)
    .filter(([, l]) => !allowed.includes(l))
    .map(([n]) => n);
}

/** F22: size of an import line against a size table. */
export function importLineCost(
  line: string,
  sizes: Record<string, number>,
): number {
  const m = /import\s*\{([^}]*)\}/.exec(line);
  if (!m) return sizes['*'] ?? 0;
  return m[1]!
    .split(',')
    .map((s) => s.trim().split(/\s+as\s+/)[0]!)
    .filter(Boolean)
    .reduce((s, n) => s + (sizes[n] ?? 0), 0);
}

/** F23: where server and client markup first differ. */
export function firstHydrationMismatch(
  server: string,
  client: string,
): { index: number; server: string; client: string } | undefined {
  const n = Math.max(server.length, client.length);
  for (let i = 0; i < n; i++)
    if (server[i] !== client[i])
      return {
        index: i,
        server: server.slice(i, i + 12),
        client: client.slice(i, i + 12),
      };
  return undefined;
}

/** F24: typed assertion that reports a readable diff. */
export function diffRanges(actual: IsoRange, expected: IsoRange): string[] {
  return (['start', 'end'] as const)
    .filter((k) => actual[k] !== expected[k])
    .map((k) => `${k}: expected ${expected[k]}, got ${actual[k]}`);
}

/** F25: accessibility audit of example markup. */
export function auditExampleHtml(html: string): string[] {
  const out: string[] = [];
  if (/<img\b(?![^>]*\balt=)/.test(html)) out.push('img without alt');
  if (/<button\b[^>]*>\s*<\/button>/.test(html))
    out.push('button without text');
  if (/<input\b(?![^>]*\b(aria-label|id)=)/.test(html))
    out.push('input without label');
  if (/tabindex="[1-9]/.test(html)) out.push('positive tabindex');
  return out;
}
