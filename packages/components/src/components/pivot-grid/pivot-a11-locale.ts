/* ----------------------------- F20 strings -------------------------- */

export type WarPivotGridA11yBundle = Record<string, string>;


export const A11Y_EN: WarPivotGridA11yBundle = {
  grandTotal: 'Grand total',
  subtotalOf: 'Total {name}',
  total: 'Total',
  rows: 'Rows',
  noValue: 'No value',
  error: 'Error',
  filtered: 'Filtered',
  sortHint: 'Press Enter to sort',
  sortedAsc: 'Sorted ascending',
  sortedDesc: 'Sorted descending',
  sortedNone: 'Sort removed',
  expanded: 'Expanded',
  collapsed: 'Collapsed',
  recalculated:
    'Pivot updated: {rows, plural, one {# row} other {# rows}}, {cols, plural, one {# column} other {# columns}}',
  stillWorking: 'Still calculating',
  calcError: 'Calculation failed: {error}',
  pickedUp:
    'Picked up {name}. Use arrow keys to choose an area, Space to drop, Escape to cancel.',
  moved: '{name} moved to {area}, position {pos} of {size}',
  cancelled: 'Move cancelled',
  reordered: '{name} moved, {pos} of {size}',
  filterApplied:
    'Filter on {field}: {members, plural, one {# member} other {# members}}, {rows, plural, one {# row} other {# rows}}',
  filterCleared: 'Filter on {field} cleared',
  filterMatches: '{count, plural, one {# match} other {# matches}}',
  measureLabel: '{measure}, {aggregate}',
  unitSpelled: '{value} {unit}',
  drillTruncated: 'Showing {shown} of {total} records',
  drillTitle:
    'Details: {context} — {count, plural, one {# record} other {# records}}',
  moveFirst: 'Move first',
  moveLeft: 'Move left',
  moveRight: 'Move right',
  moveLast: 'Move last',
  contextMenu: 'Context menu',
  shortcutHelp: 'Keyboard shortcuts',
  conflict: 'Shortcut {key} is already used by {action}',
  negative: 'negative',
};


const A11Y_BUNDLES = new Map<string, WarPivotGridA11yBundle>([['en', A11Y_EN]]);


/** Registers an accessibility text bundle for a locale. */
export function setA11yLocale(
  code: string,
  bundle: Partial<WarPivotGridA11yBundle>,
): void {
  A11Y_BUNDLES.set(code.toLowerCase(), {
    ...A11Y_EN,
    ...bundle,
  } as WarPivotGridA11yBundle);
}


/** Returns the accessibility text bundle for a locale. */
export function getA11yBundle(
  locale: string | undefined,
  overrides?: Partial<WarPivotGridA11yBundle>,
): WarPivotGridA11yBundle {
  const code = (locale ?? 'en').toLowerCase();
  const base =
    A11Y_BUNDLES.get(code) ??
    A11Y_BUNDLES.get(code.split('-')[0] as string) ??
    A11Y_EN;
  return { ...base, ...(overrides as WarPivotGridA11yBundle | undefined) };
}


/** Keys that are used in templates but missing in a bundle. */
export function getMissingA11yKeys(
  bundle: Partial<WarPivotGridA11yBundle>,
): string[] {
  return Object.keys(A11Y_EN).filter((k) => !(k in bundle));
}


/**
 * Minimal ICU-style formatter: `{name}` and `{n, plural, one {..} other {..}}`
 * with `#` for the number, using the plural categories of `locale`.
 */
export function formatA11y(
  template: string,
  params: Record<string, string | number> = {},
  locale = 'en',
): string {
  const rules = new Intl.PluralRules(locale);
  let out = '';
  let i = 0;
  while (i < template.length) {
    const ch = template[i] as string;
    if (ch !== '{') {
      out += ch;
      i += 1;
      continue;
    }
    let depth = 1;
    let j = i + 1;
    while (j < template.length && depth > 0) {
      if (template[j] === '{') depth += 1;
      else if (template[j] === '}') depth -= 1;
      j += 1;
    }
    const inner = template.slice(i + 1, j - 1);
    const m = /^(\w+)\s*,\s*plural\s*,\s*([\s\S]*)$/.exec(inner);
    if (!m) {
      out += String(params[inner.trim()] ?? `{${inner}}`);
    } else {
      const n = Number(params[m[1] as string] ?? 0);
      const forms = new Map<string, string>();
      const re = /(\w+|=\d+)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g;
      let f: RegExpExecArray | null;
      while ((f = re.exec(m[2] as string)))
        forms.set(f[1] as string, f[2] as string);
      const form =
        forms.get(`=${n}`) ??
        forms.get(rules.select(n)) ??
        forms.get('other') ??
        '';
      out += formatA11y(
        form.replace(/#/g, new Intl.NumberFormat(locale).format(n)),
        params,
        locale,
      );
    }
    i = j;
  }
  return out;
}


/** Returns one localized accessibility text with its parameters filled in. */
export function getA11yText(
  bundle: WarPivotGridA11yBundle,
  key: string,
  params?: Record<string, string | number>,
  locale?: string,
): string {
  return formatA11y(bundle[key] ?? key, params, locale);
}


/** Right-to-left scripts, used when direction is `auto`. */
export function isRtlLocale(locale: string | undefined): boolean {
  const l = (locale ?? '').toLowerCase().split('-')[0] as string;
  return ['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'yi', 'dv', 'ug'].includes(l);
}
