export const gridThemeParts = [
  'header',
  'row',
  'cell',
  'menu',
  'panel',
  'editor',
  'footer',
  'overlay',
] as const;

export interface GridDesignTheme {
  readonly name: 'material' | 'lightning';
  readonly tokens: Readonly<Record<string, string>>;
  readonly icons: Readonly<Record<string, string>>;
  readonly covers: readonly (typeof gridThemeParts)[number][];
}

export const gridMaterialTheme: GridDesignTheme = {
  name: 'material',
  tokens: {
    '--war-color-accent': 'var(--md-sys-color-primary)',
    '--war-color-surface': 'var(--md-sys-color-surface)',
    '--war-grid-border-color': 'var(--md-sys-color-outline-variant)',
    '--war-radius': '4px',
  },
  icons: {
    sortAsc: 'arrow_upward',
    sortDesc: 'arrow_downward',
    filter: 'filter_list',
  },
  covers: [...gridThemeParts],
};

export const gridLightningTheme: GridDesignTheme = {
  name: 'lightning',
  tokens: {
    '--war-color-accent': 'var(--slds-g-color-brand-base-50)',
    '--war-color-surface': 'var(--slds-g-color-neutral-base-100)',
    '--war-grid-border-color': 'var(--slds-g-color-border-base-1)',
    '--war-radius': '0.25rem',
  },
  icons: { sortAsc: 'arrowup', sortDesc: 'arrowdown', filter: 'filter' },
  covers: [...gridThemeParts],
};

/** Parts of the grid a theme does not yet cover. */
export function gridUncoveredParts(theme: GridDesignTheme): string[] {
  return gridThemeParts.filter((p) => !theme.covers.includes(p));
}

/** Icon overrides stay replaceable: a user set wins over the theme icon. */
export function gridThemeIcon(
  theme: GridDesignTheme,
  name: string,
  userIcons: Readonly<Record<string, string>> = {},
): string | undefined {
  return userIcons[name] ?? theme.icons[name];
}
