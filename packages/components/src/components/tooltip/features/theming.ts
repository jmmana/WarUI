/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument */
/** Tokens built from `brand`, `palette`, `colorScale`, `fontScale` and `tokens`. */
import { fontScale as scaleFonts } from '@warlockcode/warui-themes';
import {
  createTooltipTheme,
  parseTooltipBrand,
  tooltipPaletteReport,
  tooltipPaletteTokens,
} from '../tooltip-custom-theme.js';
import { getTooltipTokens, parseTooltipTokens } from '../tooltip-theme.js';

type Host = Record<string, any>;
/** Collects the token overrides and brand theme in effect for a tooltip host. */
export function getThemeTokens(host: Host, scheme: any) {
  const tokens: Record<string, string> = {};
  let brand: ReturnType<typeof createTooltipTheme> | undefined;
  let error: string | undefined;
  const parsed = parseTooltipBrand(host.brand);
  if (host.brand) {
    try {
      if (!parsed) throw new TypeError('Invalid brand');
      brand = createTooltipTheme(parsed);
      Object.assign(tokens, brand.tokens);
    } catch (e) {
      error = (e as Error).message;
    }
  }
  const source = host.colorScale?.length ? host.colorScale : host.palette;
  if (source) {
    try {
      Object.assign(tokens, tooltipPaletteTokens(source, scheme));
    } catch {
      // an unknown palette is ignored
    }
  }
  if (typeof host.fontScale === 'number' && Number.isFinite(host.fontScale))
    Object.assign(tokens, scaleFonts(host.fontScale));
  Object.assign(tokens, parseTooltipTokens(host.tokens));
  return { tokens, brand, error };
}

export function paletteReport(source: any, scheme: any) {
  return tooltipPaletteReport(source, scheme);
}

/** Every token in effect as plain CSS for design tools, with contrast data. */
export function getThemeExport(
  scheme: any,
  applied: Record<string, string>,
  scope: string,
): string {
  return getTooltipTokens(scheme, scope, {
    contrast: true,
    overrides: applied,
  });
}

// Names published in 2.0.0.
export { getThemeTokens as collect, getThemeExport as exportTokens };
