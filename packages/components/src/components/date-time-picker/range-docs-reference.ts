import { type IsoRange, parseIso } from './range-tools-core.js';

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

/** Formats an event type and its detail as one log line. */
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
export function getDocCoverage(docs: readonly OptionDoc[]): {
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
export const formatApiReference = (docs: readonly OptionDoc[]): string =>
  docs
    .map(
      (d) =>
        `| ${d.name} | ${d.default ?? ''} | ${d.since ?? ''} | ${d.description ?? ''} |`,
    )
    .join('\n');

/** Returns the live option names that have no entry in the docs. */
export const getUnsyncedOptions = (
  docs: readonly OptionDoc[],
  live: Record<string, unknown>,
): string[] => Object.keys(live).filter((k) => !docs.some((d) => d.name === k));


/** Formats a camelCase name as kebab-case. */
const formatKebabCase = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** Formats example source code for the given props in the chosen flavor. */
export function formatSourceExample(
  props: Record<string, unknown>,
  flavor: SourceFlavor = 'html',
): string {
  const attrs = Object.entries(props).map(([k, v]) => {
    const text = typeof v === 'string';
    if (flavor === 'html')
      return typeof v === 'boolean'
        ? v
          ? formatKebabCase(k)
          : ''
        : `${formatKebabCase(k)}="${String(v)}"`;
    if (text) return `${flavor === 'angular' ? formatKebabCase(k) : k}="${v}"`;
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
    return `${wrap[0]}${flavor === 'angular' ? formatKebabCase(k) : k}${wrap[1]}=${body}`;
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
