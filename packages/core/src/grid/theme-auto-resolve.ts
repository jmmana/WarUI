export type GridResolvedThemeName = 'light' | 'dark' | 'high-contrast';
export type GridThemeOption = GridResolvedThemeName | 'auto';

export interface GridSystemPrefs {
  readonly dark: boolean;
  readonly contrastMore: boolean;
}

export type GridThemeChangeReason = 'system' | 'option';

/** Resolves the concrete theme: contrast preference wins over color scheme. */
export function gridResolveTheme(
  option: GridThemeOption,
  prefs: GridSystemPrefs,
): GridResolvedThemeName {
  if (option !== 'auto') return option;
  if (prefs.contrastMore) return 'high-contrast';
  return prefs.dark ? 'dark' : 'light';
}

/** Controller that reacts to live media changes and fires themechange with reason 'system'. */
export class GridThemeController {
  resolvedTheme: GridResolvedThemeName;
  private listeners = new Set<
    (theme: GridResolvedThemeName, reason: GridThemeChangeReason) => void
  >();

  constructor(
    private option: GridThemeOption,
    private prefs: GridSystemPrefs,
  ) {
    this.resolvedTheme = gridResolveTheme(option, prefs);
  }

  onThemeChange(
    fn: (theme: GridResolvedThemeName, reason: GridThemeChangeReason) => void,
  ): void {
    this.listeners.add(fn);
  }

  setPrefs(prefs: GridSystemPrefs): void {
    this.prefs = prefs;
    this.update('system');
  }

  setOption(option: GridThemeOption): void {
    this.option = option;
    this.update('option');
  }

  /** Destroying removes all listeners. */
  destroy(): void {
    this.listeners.clear();
  }

  get listenerCount(): number {
    return this.listeners.size;
  }

  private update(reason: GridThemeChangeReason): void {
    const next = gridResolveTheme(this.option, this.prefs);
    if (next === this.resolvedTheme) return;
    this.resolvedTheme = next;
    for (const l of this.listeners) l(next, reason);
  }
}
