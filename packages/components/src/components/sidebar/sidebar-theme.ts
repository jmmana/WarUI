/** Brand theming kit for WarSidebar. */
import { contrast } from '../file-uploader/theme.js';

export interface WarSidebarTheme {
  /** `--war-sidebar-*` tokens to put on the sidebar or a parent. */
  tokens: Record<string, string>;
  /** The tokens as CSS declarations, ready to paste. */
  css: string;
  /** WCAG ratio of each state; `passes` needs 4.5 or more in all of them. */
  contrast: { normal: number; active: number; passes: boolean };
}

const hex = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;
const WHITE = hex(0xffffff);
const BLACK = hex(0);
const readable = (background: string): string =>
  contrast(background, WHITE) >= contrast(background, BLACK) ? WHITE : BLACK;

/** Builds the sidebar tokens from six-digit hex brand values. */
export function createSidebarTheme(options: {
  brand: string;
  radius?: number;
  surface?: string;
  font?: string;
}): WarSidebarTheme {
  const surface = options.surface ?? WHITE;
  const foreground = readable(surface);
  const onBrand = readable(options.brand);
  const tokens: Record<string, string> = {
    '--war-sidebar-background': surface,
    '--war-sidebar-foreground': foreground,
    '--war-sidebar-active-background': options.brand,
    '--war-sidebar-active-foreground': onBrand,
    '--war-sidebar-border': options.brand,
    '--war-sidebar-item-radius': `${String(options.radius ?? 8)}px`,
    ...(options.font ? { '--war-sidebar-font-family': options.font } : {}),
  };
  const normal = contrast(foreground, surface);
  const active = contrast(onBrand, options.brand);
  return {
    tokens,
    css: Object.entries(tokens)
      .map(([name, value]) => `${name}: ${value};`)
      .join(' '),
    contrast: { normal, active, passes: normal >= 4.5 && active >= 4.5 },
  };
}
