import { parseIso, type IsoRange, orderRange } from './range-tools-core.js';
import type { RangeMachine } from './range-headless.js';
import { type OptionDoc, rangeOptionDocs } from './range-docs-reference.js';

/** F08/F09: playground and deep links carry state in the URL fragment. */
export function formatPlaygroundState(state: Record<string, unknown>): string {
  return btoa(unescape(encodeURIComponent(JSON.stringify(state))))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/** Parses an encoded token back into playground state, or undefined when invalid. */
export function parsePlaygroundState(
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

/** Formats the playground URL that carries the given state. */
export const formatPlaygroundUrl = (
  base: string,
  props: Record<string, unknown>,
): string => `${base}#state=${formatPlaygroundState(props)}`;


/** F10: executable checklist. */
export function handleChecklist(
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

/** Returns the warnings for option values that are invalid or conflict. */
export function getOptionWarnings(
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
export function getOptionSuggestion(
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

/** Returns the unknown option names, each with the closest known suggestion. */
export const getUnknownOptions = (
  options: Record<string, unknown>,
  known: readonly string[],
): { option: string; suggestion?: string }[] =>
  Object.keys(options)
    .filter((k) => !known.includes(k))
    .map((option) => ({ option, suggestion: getOptionSuggestion(option, known) }));


/** F15: debug snapshot of a machine. */
export function getDebugSnapshot(machine: RangeMachine) {
  const s = machine.getState();
  return {
    ...s,
    phase: s.anchor ? 'selecting-end' : s.value.start ? 'complete' : 'idle',
  };
}


/** F16: two native date inputs become one range value. */
export function getPairedInputsRange(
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

/** Returns the options with old names moved to their new names, plus the ones needing manual review. */
export function getMigratedOptions(old: Record<string, unknown>) {
  const migrated: Record<string, unknown> = {};
  const manual: string[] = [];
  for (const [k, v] of Object.entries(old)) {
    const to = optionRenames[k];
    if (to && !to.includes('.')) migrated[to] = v;
    else if (to) {
      const [head, tail] = to.split('.') as [string, string];
      migrated[head] = {
        ...(migrated[head] ?? {}),
        [tail]: v,
      };
    } else manual.push(k);
  }
  return { migrated, manual };
}
