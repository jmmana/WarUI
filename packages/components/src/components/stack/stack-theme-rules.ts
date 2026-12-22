import { themes } from '@warlockcode/warui-themes';
import type { ResolvedTheme, ThemeColors } from './stack-types.js';

/** Theme colour declarations painted by the stack. @exception default-path */
const themeColors = (name: ResolvedTheme): ThemeColors => themes[name];
/** The few colours the stack itself paints with. */
export const OWN_KEYS = [
  'surface',
  'on-surface',
  'border',
  'border-subtle',
  'focus-ring',
] as const;
/** Color decls, run by the default mount. @exception default-path */
export const colorDecls = (
  prefix: string,
  name: ResolvedTheme,
  keys: readonly string[],
): string =>
  keys.map((key) => `${prefix}${key}: ${themeColors(name)[key]};`).join('\n');
/** Theme rules, run by the default mount. @exception default-path */
export const themeRules = (): string =>
  (['light', 'dark', 'high-contrast'] as const)
    .map((name) => {
      const scheme = name === 'light' ? 'light' : 'dark';
      const hc = name === 'high-contrast' ? '--stac-hc-width: 2px;' : '';
      const full = colorDecls(
        '--war-color-',
        name,
        Object.keys(themeColors(name)),
      );
      const own = colorDecls('--war-color-', name, OWN_KEYS);
      return `
      :host([theme='${name}']:not([unstyled])) { color-scheme: ${scheme}; ${full} ${hc} }
      :host([data-war-scope='${name}']:not([theme='light']):not([theme='dark']):not([theme='high-contrast']):not([unstyled])) { color-scheme: ${scheme}; ${own} ${hc} }`;
    })
    .join('\n');
