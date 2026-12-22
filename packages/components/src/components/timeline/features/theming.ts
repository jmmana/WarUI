/** Colour tokens of `theme` and `brand`; only timelines that set them load the theme package. */
import { createTheme, themes } from '@warlockcode/warui-themes';
import { devWarn } from '../../../base/dev-warn.js';
import type { TimelineHost } from '../timeline-host.js';

/** Colour tokens of the chosen theme and of the `brand` colour. */
export function getThemeTokens(host: TimelineHost): Record<string, string> {
  const dark = host.ownerDocument.defaultView?.matchMedia?.(
    '(prefers-color-scheme: dark)',
  ).matches;
  const theme =
    host.theme === 'auto'
      ? undefined
      : host.theme === 'system'
        ? dark
          ? 'dark'
          : 'light'
        : host.theme;
  const tokens: Record<string, string> = {};
  if (theme) {
    const colors = (themes as Record<string, Record<string, string>>)[theme];
    for (const [key, value] of Object.entries(colors ?? {}))
      tokens[`--war-color-${key}`] = value;
    tokens['background'] = 'var(--war-color-surface)';
  }
  if (host.brand) {
    try {
      Object.assign(
        tokens,
        createTheme({
          color: host.brand,
          scheme: theme === 'dark' ? 'dark' : 'light',
        }).tokens,
      );
    } catch {
      devWarn('war-timeline', `invalid brand colour "${host.brand}".`);
    }
  }
  return tokens;
}
