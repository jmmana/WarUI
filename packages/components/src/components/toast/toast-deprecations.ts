import { warnToast, type WarToastWarningCode } from './toast-warnings.js';

export interface WarToastDeprecation {
  code: WarToastWarningCode;
  /** The old option name. */
  old: string;
  /** The option that replaces it. */
  replacement: string;
  since: string;
  /** First major version that no longer accepts it. */
  removeIn: string;
  /** Turns the old value into the new one. */
  convert?: (value: unknown) => unknown;
}

/** Options that were renamed. They keep working with `compat: true` and a warning. */
export const DEPRECATIONS: readonly WarToastDeprecation[] = [
  {
    code: 'WT-D001',
    old: 'timeout',
    replacement: 'duration',
    since: '0.9.0',
    removeIn: '1.0.0',
  },
  {
    code: 'WT-D002',
    old: 'closable',
    replacement: 'closeButton',
    since: '0.9.0',
    removeIn: '1.0.0',
    convert: (value) => (value ? 'always' : 'never'),
  },
  {
    code: 'WT-D003',
    old: 'sticky',
    replacement: 'persistent',
    since: '0.9.0',
    removeIn: '1.0.0',
  },
  {
    code: 'WT-D004',
    old: 'onClose',
    replacement: 'onRemoved',
    since: '0.9.0',
    removeIn: '1.0.0',
  },
  {
    code: 'WT-D005',
    old: 'kind',
    replacement: 'type',
    since: '0.9.0',
    removeIn: '1.0.0',
  },
];

export interface WarToastCompatResult<T> {
  options: T;
  deprecated: WarToastDeprecation[];
}

/** Moves old option names to the new ones, once per toast, and reports each use. */
export function applyCompat<T extends object>(
  options: T,
  report: (deprecation: WarToastDeprecation) => void = (d) =>
    warnToast(
      d.code,
      `"${d.old}" is deprecated since ${d.since}; use "${d.replacement}". It is removed in ${d.removeIn}.`,
    ),
): WarToastCompatResult<T> {
  const next = { ...options } as Record<string, unknown>;
  const used: WarToastDeprecation[] = [];
  for (const entry of DEPRECATIONS) {
    if (!(entry.old in next)) continue;
    const value = next[entry.old];
    delete next[entry.old];
    if (!(entry.replacement in next))
      next[entry.replacement] = entry.convert ? entry.convert(value) : value;
    used.push(entry);
    report(entry);
  }
  return { options: next as T, deprecated: used };
}

/** The mapping as rows, for a migration guide. */
export function migrationTable(): {
  from: string;
  to: string;
  since: string;
  removeIn: string;
  code: string;
}[] {
  return DEPRECATIONS.map((d) => ({
    from: d.old,
    to: d.replacement,
    since: d.since,
    removeIn: d.removeIn,
    code: d.code,
  }));
}

/** Index just after the parenthesis that closes the one at `open`. */
function closing(source: string, open: number): number {
  let depth = 0;
  let quote = '';
  for (let i = open; i < source.length; i++) {
    const c = source[i]!;
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = '';
    } else if (c === '"' || c === "'" || c === '`') quote = c;
    else if (c === '(') depth++;
    else if (c === ')' && --depth === 0) return i + 1;
  }
  return source.length;
}

/**
 * Best-effort codemod: renames old option keys inside `toast(...)` and
 * `toast.<type>(...)` calls. Review the result; computed keys are left alone.
 */
export function codemodToastSource(source: string): {
  code: string;
  changes: number;
} {
  let changes = 0;
  let out = '';
  let cursor = 0;
  const call =
    /\btoast(?:\.(?:info|success|warning|error|loading|promise))?\(/g;
  for (let match = call.exec(source); match; match = call.exec(source)) {
    const start = match.index + match[0].length - 1;
    const end = closing(source, start);
    let text = source.slice(start, end);
    for (const entry of DEPRECATIONS) {
      const key = new RegExp(`(\\{|,)(\\s*)${entry.old}(\\s*:)`, 'g');
      text = text.replace(
        key,
        (_all, lead: string, space: string, colon: string) => {
          changes++;
          return `${lead}${space}${entry.replacement}${colon}`;
        },
      );
    }
    out += source.slice(cursor, start) + text;
    cursor = end;
    call.lastIndex = end;
  }
  return { code: out + source.slice(cursor), changes };
}
