/** Brand and palette theming of the tooltip: built from `brand`, `palette` and `colorScale`. */
import {
  contrastRatio,
  createTheme,
  definePalette,
  paletteTokens,
  palettes,
  themes,
  type BrandInput,
  type BrandTheme,
  type ColorPalette,
  type ContrastCheck,
  type PaletteName,
} from '@warlockcode/warui-themes';
import type { WarTooltipScheme } from './tooltip-theme.js';

/** Builds a complete theme from a few brand values and checks the bubble contrast. */
export function createTooltipTheme(brand: BrandInput): BrandTheme {
  const base = createTheme(brand);
  const tokens: Record<string, string> = { ...base.tokens };
  const primary = tokens['--war-color-primary'];
  const onPrimary = tokens['--war-color-on-primary'];
  if (primary) tokens['--war-tooltip-background'] = primary;
  if (onPrimary) tokens['--war-tooltip-color'] = onPrimary;
  if (tokens['--war-radius-md'])
    tokens['--war-tooltip-radius'] = tokens['--war-radius-md'];
  if (tokens['--war-font-family'])
    tokens['--war-tooltip-font-family'] = tokens['--war-font-family'];
  if (primary) tokens['--war-tooltip-focus-ring-color'] = primary;
  const surface = themes[brand.scheme ?? 'light'].surface;
  const contrast: ContrastCheck[] = [...base.contrast];
  if (primary && onPrimary) {
    const ratio =
      Math.round((contrastRatio(onPrimary, primary) ?? 0) * 100) / 100;
    contrast.push({
      name: 'tooltip text on tooltip surface',
      foreground: onPrimary,
      background: primary,
      ratio,
      required: 4.5,
      pass: ratio >= 4.5,
    });
    const edge = Math.round((contrastRatio(primary, surface) ?? 0) * 100) / 100;
    contrast.push({
      name: 'tooltip surface on page',
      foreground: primary,
      background: surface,
      ratio: edge,
      required: 3,
      pass: edge >= 3,
    });
  }
  return {
    tokens,
    contrast,
    ok: contrast.every((check) => check.pass),
    css(scope = ':root') {
      if (!/^[\w\s.#:[\]="'>*-]+$/.test(scope))
        throw new TypeError(`Invalid scope selector: ${scope}`);
      const lines = Object.entries(tokens).map(([n, v]) => `  ${n}: ${v};`);
      return `${scope} {\n${lines.join('\n')}\n}\n`;
    },
  };
}

/** Parses a brand attribute (`#hex` or a JSON `BrandInput`) or object. */
export function parseTooltipBrand(
  input: string | BrandInput | null | undefined,
): BrandInput | undefined {
  if (!input) return undefined;
  if (typeof input === 'object') return input;
  const text = input.trim();
  if (!text.startsWith('{')) return text ? { color: text } : undefined;
  try {
    const parsed = JSON.parse(text) as Partial<BrandInput>;
    return typeof parsed.color === 'string'
      ? (parsed as BrandInput)
      : undefined;
  } catch {
    return undefined;
  }
}

export interface TooltipPaletteReport {
  kind: ColorPalette['kind'];
  colorBlindSafe: boolean;
  /** Palette colour used for the bubble border (best contrast on the bubble). */
  accent: string;
  accentRatio: number;
  /** Palette colour used for the trigger underline (best contrast on the page). */
  triggerAccent: string;
  triggerRatio: number;
  /** True when both accents reach 3:1; colour is never the only cue either way. */
  pass: boolean;
}

function resolvePalette(
  palette: ColorPalette | readonly string[] | string | null | undefined,
): ColorPalette | undefined {
  if (!palette) return undefined;
  if (typeof palette === 'string')
    return (palettes as Record<string, ColorPalette>)[palette];
  if (Array.isArray(palette)) {
    try {
      return definePalette('categorical', palette as readonly string[]);
    } catch {
      return undefined;
    }
  }
  return palette as ColorPalette;
}

function bestAgainst(colors: readonly string[], background: string) {
  let best = { color: colors[0] ?? '', ratio: 0 };
  for (const color of colors) {
    const ratio =
      Math.round((contrastRatio(color, background) ?? 0) * 100) / 100;
    if (ratio > best.ratio) best = { color, ratio };
  }
  return best;
}

/** Which palette colours the tooltip uses and how readable they are in `theme`. */
export function tooltipPaletteReport(
  palette: PaletteName | ColorPalette | readonly string[],
  theme: WarTooltipScheme = 'light',
): TooltipPaletteReport | undefined {
  const found = resolvePalette(palette);
  if (!found) return undefined;
  const colors = themes[theme] as Record<string, string>;
  const accent = bestAgainst(found.colors, colors['on-surface']!);
  const trigger = bestAgainst(found.colors, colors['surface']!);
  return {
    kind: found.kind,
    colorBlindSafe: found.colorBlindSafe,
    accent: accent.color,
    accentRatio: accent.ratio,
    triggerAccent: trigger.color,
    triggerRatio: trigger.ratio,
    pass: accent.ratio >= 3 && trigger.ratio >= 3,
  };
}

/** `--war-palette-N` tokens plus the accent bindings of the bubble and trigger. */
export function tooltipPaletteTokens(
  palette: PaletteName | ColorPalette | readonly string[],
  theme: WarTooltipScheme = 'light',
  count = 5,
): Record<string, string> {
  const found = resolvePalette(palette);
  if (!found) throw new RangeError('Unknown palette');
  const report = tooltipPaletteReport(found, theme)!;
  return {
    ...paletteTokens(found, Math.max(1, Math.min(32, Math.floor(count)))),
    '--war-tooltip-accent': report.accent,
    '--war-tooltip-trigger-accent': report.triggerAccent,
  };
}

