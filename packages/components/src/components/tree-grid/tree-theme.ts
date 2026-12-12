/**
 * Design tokens, themes and density of war-tree-grid (A12): the token table,
 * the light, dark and high-contrast sets, and the helpers that apply them.
 */

export type TreeTokenTier = 'global' | 'semantic' | 'component';

export interface TreeToken {
  name: string;
  tier: TreeTokenTier;
  default: string;
  description: string;
}

/** Every themable property of the grid, as a documented `--war-tg-*` token. */
export const TREE_TOKENS: readonly TreeToken[] = [
  { name: '--war-tg-surface', tier: 'global', default: 'Canvas', description: 'Background of the grid and its sticky regions' },
  { name: '--war-tg-text', tier: 'global', default: 'CanvasText', description: 'Primary text colour' },
  { name: '--war-tg-muted', tier: 'global', default: 'GrayText', description: 'Secondary text, icons and disabled content' },
  { name: '--war-tg-border', tier: 'global', default: 'ButtonBorder', description: 'Borders and separators' },
  { name: '--war-tg-accent', tier: 'global', default: 'Highlight', description: 'Accent for selection, focus and drop targets' },
  { name: '--war-tg-danger', tier: 'global', default: 'LinkText', description: 'Error and invalid states' },
  { name: '--war-tg-font-family', tier: 'global', default: 'inherit', description: 'Font family of the grid' },
  { name: '--war-tg-font-size', tier: 'global', default: '0.9rem', description: 'Base font size' },
  { name: '--war-tg-radius', tier: 'global', default: '0', description: 'Corner radius of the grid frame' },
  { name: '--war-tg-row-hover', tier: 'semantic', default: 'transparent', description: 'Background of the row under the pointer' },
  { name: '--war-tg-row-selected', tier: 'semantic', default: 'color-mix(in srgb, var(--war-tg-accent) 14%, transparent)', description: 'Background of selected rows' },
  { name: '--war-tg-row-stripe', tier: 'semantic', default: 'transparent', description: 'Background of alternate rows' },
  { name: '--war-tg-focus', tier: 'semantic', default: 'var(--war-tg-accent)', description: 'Focus ring colour' },
  { name: '--war-tg-guide', tier: 'semantic', default: 'var(--war-tg-border)', description: 'Tree guide line colour' },
  { name: '--war-tg-row-height', tier: 'component', default: '2rem', description: 'Minimum row height; drives virtualization' },
  { name: '--war-tg-cell-padding', tier: 'component', default: '0.5rem', description: 'Inline padding of cells' },
  { name: '--war-tg-indent', tier: 'component', default: '1rem', description: 'Indent per tree level' },
  { name: '--war-tg-toggle-size', tier: 'component', default: '1.5rem', description: 'Hit area of the expand toggle (24px minimum)' },
  { name: '--war-tg-height', tier: 'component', default: '24rem', description: 'Maximum height of the scroll area' },
];

const TOKEN_NAME = /^--war-tg-[a-z0-9-]+$/;

/** Accepts `accent` or `--war-tg-accent` and returns the custom property name. */
export function treeTokenName(name: string): string | undefined {
  const full = name.startsWith('--') ? name : `--war-tg-${name}`;
  return TOKEN_NAME.test(full) ? full : undefined;
}

/** Light tokens: the defaults, left to the host page where possible. */
export const TREE_THEME_LIGHT: Readonly<Record<string, string>> = {
  '--war-tg-surface': '#ffffff',
  '--war-tg-text': '#1b1f24',
  '--war-tg-muted': '#545d68',
  '--war-tg-border': '#c7ccd1',
  '--war-tg-accent': '#0b57d0',
  '--war-tg-danger': '#b3261e',
};

/** Dark tokens. */
export const TREE_THEME_DARK: Readonly<Record<string, string>> = {
  '--war-tg-surface': '#14181d',
  '--war-tg-text': '#e6e9ed',
  '--war-tg-muted': '#aab2bb',
  '--war-tg-border': '#3b434c',
  '--war-tg-accent': '#8ab4f8',
  '--war-tg-danger': '#f2b8b5',
};

/** High-contrast tokens with 7:1 text contrast. */
export const TREE_THEME_CONTRAST: Readonly<Record<string, string>> = {
  '--war-tg-surface': '#000000',
  '--war-tg-text': '#ffffff',
  '--war-tg-muted': '#e0e0e0',
  '--war-tg-border': '#ffffff',
  '--war-tg-accent': '#ffff00',
  '--war-tg-danger': '#ff9c9c',
};
