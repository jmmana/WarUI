import { applyNonceSheet } from '../copy-button/copy-theming.js';
import { colorScale, definePalette, palettes, type BrandInput, type BrandTheme, type ColorPalette, type ContrastCheck, type PaletteName } from '@warlockcode/warui-themes';

export { TOOLTIP_TOKENS, type TooltipToken } from './tooltip-tokens.js';

export {
  colorScale as tooltipColorScale,
  definePalette as defineTooltipPalette,
  palettes as tooltipPalettes,
  type BrandInput as TooltipBrandInput,
  type BrandTheme as TooltipBrandTheme,
  type ColorPalette as TooltipColorPalette,
  type ContrastCheck as TooltipContrastCheck,
  type PaletteName as TooltipPaletteName,
};

export {
  createTooltipTheme,
  parseTooltipBrand,
  tooltipPaletteReport,
  tooltipPaletteTokens,
  type TooltipPaletteReport,
} from './tooltip-custom-theme.js';
export type { WarTooltipTheme, WarTooltipDensity, WarTooltipCssState, WarTooltipPart, WarTooltipScheme } from './tooltip-theme-model.js';
export { TOOLTIP_THEMES, TOOLTIP_DENSITIES, TOOLTIP_STATES, TOOLTIP_PARTS, resolveRegionScheme, resolveTooltipTheme, resolveRegionDensity, parseTooltipValue, parseTooltipTokens } from './tooltip-theme-model.js';
export type { TooltipContrastRow } from './tooltip-theme-contrast.js';
export { getTooltipContrastReport, getTooltipTokens } from './tooltip-theme-contrast.js';
export type { TooltipThemeProviderOptions } from './tooltip-theme-provider.js';
export { TooltipThemeProvider } from './tooltip-theme-provider.js';
export { tooltipThemeStyles } from './tooltip-theme-styles.js';
export { TooltipThemeController } from './tooltip-theme-controller.js';

/** Writes the instance theme sheet through adopted style sheets, falling back to a style element. */
export function applyThemeSheet(root: ShadowRoot, text: string, nonce: string | undefined): () => void {
  try {
    return applyNonceSheet(root, 'war-tooltip-theme', text, nonce);
  } catch {
    return applyNonceSheet(root, 'war-tooltip-theme', text, nonce, { forceStyleElement: true });
  }
}

// Names published in 2.0.0.
export { resolveRegionScheme as regionScheme, resolveRegionDensity as regionDensity, parseTooltipTokens as safeTooltipTokens } from './tooltip-theme-model.js';
export { parseTooltipValue as safeTooltipValue } from './tooltip-theme-model.js';
export { getTooltipContrastReport as tooltipContrastReport, getTooltipTokens as exportTooltipTokens } from './tooltip-theme-contrast.js';
