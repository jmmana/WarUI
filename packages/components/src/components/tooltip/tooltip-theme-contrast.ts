import { themes, contrastRatio, exportTokens as exportBaseTokens } from '@warlockcode/warui-themes';
import { TOOLTIP_TOKENS } from './tooltip-tokens.js';
import { type WarTooltipScheme, parseTooltipTokens } from './tooltip-theme-model.js';

export interface TooltipContrastRow {
  name: string;
  foreground: string;
  background: string;
  ratio: number;
  required: number;
  pass: boolean;
}


/** Contrast of every default text and border pairing of the bubble in `theme`. */
export function getTooltipContrastReport(
  theme: WarTooltipScheme = 'light',
): TooltipContrastRow[] {
  const colors = themes[theme] as Record<string, string>;
  const strict = theme === 'high-contrast';
  const text = strict ? 7 : 4.5;
  const graphic = strict ? 4.5 : 3;
  const pairs: [string, string, string, number][] = [
    ['bubble text on bubble', colors['surface']!, colors['on-surface']!, text],
    ['bubble on page', colors['on-surface']!, colors['surface']!, graphic],
    [
      'brand bubble text on brand',
      colors['on-primary']!,
      colors['primary']!,
      text,
    ],
    ['focus ring on page', colors['focus-ring']!, colors['surface']!, graphic],
  ];
  if (strict)
    pairs.push([
      'border on page',
      colors['on-surface']!,
      colors['surface']!,
      7,
    ]);
  return pairs.map(([name, foreground, background, required]) => {
    const ratio =
      Math.round((contrastRatio(foreground, background) ?? 0) * 100) / 100;
    return {
      name,
      foreground,
      background,
      ratio,
      required,
      pass: ratio >= required,
    };
  });
}


/**
 * Every tooltip token as plain CSS for design tools: the base theme tokens, the
 * documented `--war-tooltip-*` defaults and, with `contrast`, a comment with the
 * ratio of every colour pair. `overrides` replace the defaults.
 */
export function getTooltipTokens(
  theme: WarTooltipScheme = 'light',
  scope = ':root',
  options: { contrast?: boolean; overrides?: Record<string, string> } = {},
): string {
  const base = exportBaseTokens(theme, scope).replace(/\n$/, '');
  const values = new Map(
    TOOLTIP_TOKENS.map((token) => [token.name, token.default] as const),
  );
  for (const [name, value] of Object.entries(
    parseTooltipTokens(options.overrides),
  ))
    values.set(name, value);
  const lines = [...values].map(([name, value]) => `  ${name}: ${value};`);
  const block = `${scope} {\n${lines.join('\n')}\n}\n`;
  const report = options.contrast
    ? `/* Tooltip contrast, ${theme} theme\n${getTooltipContrastReport(theme)
        .map(
          (row) =>
            ` * ${row.name}: ${row.ratio.toFixed(2)}:1 (needs ${row.required}:1) ${row.pass ? 'pass' : 'FAIL'}`,
        )
        .join('\n')}\n */\n`
    : '';
  return `${report}${base}\n${block}`;
}
