export type {
  WarTextAreaTheme,
  WarTextAreaResolvedTheme,
  WarTextAreaColorScale,
  WarTextAreaPaletteName,
  WarTextAreaColorPalette,
  WarTextAreaToken,
  WarTextAreaPart,
  WarTextAreaStateName,
  WarTextAreaStateDoc,
  WarTextAreaBrandInput,
  WarTextAreaContrastCheck,
  WarTextAreaBrandTheme,
  WarTextAreaExportTokensOptions,
  WarTextAreaApplyTokensOptions,
} from './text-area-theme-types.js';
export { textAreaTokens } from './text-area-theme-token-table.js';
export {
  textAreaParts,
  textAreaStates,
  resolveTheme as normalizeTheme,
  resolveColorScale as normalizeColorScale,
  isSafeCssTokenName,
  isSafeCssValue,
  resolveTokenMap as normalizeTokenMap,
  createThemeTokenCss as buildThemeTokenCss,
} from './text-area-theme-css.js';
export {
  createTextAreaTheme,
  createTextAreaPalette, createTextAreaPalette as defineTextAreaPalette,
  resolveTextAreaPalette,
  getTextAreaPaletteColors,
  getTextAreaPaletteTokens,
  getTextAreaFontScaleTokens,
} from './text-area-theme-palette.js';
export {
  resolveScopedTheme,
  resolveScopedDensity,
  applyTextAreaScopedTheme,
} from './text-area-theme-scope.js';
export {
  WarTextAreaThemeProvider,
  createTextAreaThemeProvider,
  applyTextAreaTokens,
  getExportedTextAreaTokens, getExportedTextAreaTokens as exportTextAreaTokens,
} from './text-area-theme-provider.js';
