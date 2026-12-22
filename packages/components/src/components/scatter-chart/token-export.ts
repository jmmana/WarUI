/* `exportTokens()` of the scatter chart. */
import { exportTokens, themes } from '@warlockcode/warui-themes';
import type { ScatterChartHost } from './scatter-host.js';

/** Relative luminance of a plain hex colour, else null. */
function getLuminance(hex: string | undefined): number | null {
  const m = /^#([0-9a-f]{6})$/i.exec(hex ?? '');
  if (!m) return null;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(m[1]!.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

/** WCAG contrast ratio of two hex colours, or null when they are not plain hex. */
function getContrast(a: string | undefined, b: string | undefined): number | null {
  const [x, y] = [getLuminance(a), getLuminance(b)];
  if (x === null || y === null) return null;
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** The tokens of the theme in use, with the contrast of its text. */
export function handleExportTokens(host: ScatterChartHost, scope = ':root'): Promise<string> {
  const dark = host.ownerDocument.defaultView?.matchMedia?.(
    '(prefers-color-scheme: dark)',
  ).matches;
  const name =
    host.theme === 'auto' || !host.theme
      ? dark
        ? 'dark'
        : 'light'
      : host.theme;
  const css = exportTokens(name, scope);
  const palette =
    (themes as Record<string, Record<string, string>>)[name] ?? {};
  const ratio = getContrast(palette['on-surface'], palette['surface']);
  return Promise.resolve(
    ratio
      ? `/* contrast on-surface on surface: ${ratio.toFixed(2)}:1 */\n${css}`
      : css,
  );
}
