import { A11Y_EN, registerA11yLocale } from './pivot-a11.js';

export type WarPivotGridLocalePack = Record<string, string>;


/** UI strings of the default (English) pack: the accessibility keys plus the chrome. */
export const DEFAULT_LOCALE_PACK: WarPivotGridLocalePack = {
  ...A11Y_EN,
  columns: 'Columns',
  values: 'Values',
  filters: 'Filters',
  search: 'Search',
  noData: 'No data',
  apply: 'Apply',
  cancel: 'Cancel',
  clear: 'Clear',
  selectAll: 'Select all',
  fieldList: 'Field list',
  loading: 'Loading',
  copied: 'Copied',
};


export const localeKeys: readonly string[] = Object.keys(DEFAULT_LOCALE_PACK);


export const PACKS = new Map<string, WarPivotGridLocalePack>([
  ['en', DEFAULT_LOCALE_PACK],
]);


/** Registers a pack in the process; partial packs fall back key by key. */
export function registerLocalePack(
  code: string,
  pack: Partial<WarPivotGridLocalePack>,
): void {
  const key = code.toLowerCase();
  PACKS.set(key, {
    ...(PACKS.get(key) ?? {}),
    ...(pack as WarPivotGridLocalePack),
  });
  registerA11yLocale(code, pack);
}


export function hasLocalePack(code: string): boolean {
  return PACKS.has(code.toLowerCase());
}


export function localeChain(
  locale: string,
  fallbacks: readonly string[] = [],
): string[] {
  const out: string[] = [];
  const add = (c: string): void => {
    const l = c.toLowerCase();
    if (!out.includes(l)) out.push(l);
  };
  add(locale);
  const base = locale.split('-')[0] as string;
  add(base);
  for (const f of fallbacks) add(f);
  add('en');
  return out;
}
