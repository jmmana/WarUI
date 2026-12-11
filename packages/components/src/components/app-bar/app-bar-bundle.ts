/** Declared module sizes (gzip bytes) used by the bundle composer; budgets, not live measurements. */
export const warAppBarModuleBytes = {
  'base-app-bar': 7800,
  'autocomplete-search': 2600,
  'mega-menu': 3100,
  'scroll-spy': 900,
} as const;
export type WarAppBarModule = keyof typeof warAppBarModuleBytes;
export const warAppBarModuleEntries: Readonly<Record<WarAppBarModule, string>> =
  {
    'base-app-bar': '@warlockcode/warui/app-bar',
    'autocomplete-search': '@warlockcode/warui/app-bar/search',
    'mega-menu': '@warlockcode/warui/app-bar/mega-menu',
    'scroll-spy': '@warlockcode/warui/app-bar/scroll-spy',
  };
/** The base module is always included; optional ones are added only when selected. */
export function warAppBarBundle(selected: readonly WarAppBarModule[]): {
  modules: WarAppBarModule[];
  bytes: number;
  imports: string[];
} {
  const modules: WarAppBarModule[] = [
    'base-app-bar',
    ...selected.filter(
      (m, i) => m !== 'base-app-bar' && selected.indexOf(m) === i,
    ),
  ];
  return {
    modules,
    bytes: modules.reduce((sum, m) => sum + warAppBarModuleBytes[m], 0),
    imports: modules.map((m) => `import '${warAppBarModuleEntries[m]}';`),
  };
}
