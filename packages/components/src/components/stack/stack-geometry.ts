/** Pure helpers of WarStack: value normalisation and responsive resolution. */

export {
  AXES,
  BREAKPOINTS,
  BREAKPOINT_KEYS,
  EQUALIZE_MODES,
  GAP_PRESETS,
  OVERFLOWS,
  gapCss,
  isAxis,
  normalizeAxis,
  normalizeBoolean,
  normalizeGap,
  normalizeLength,
  normalizeRatio,
  parseResponsive,
  pickResponsive,
  resolveBreakpoints,
} from './stack-layout-values.js';
export type {
  WarStackAxis,
  WarStackBreakpoint,
  WarStackBreakpoints,
  WarStackEqualize,
  WarStackGapPreset,
  WarStackOverflow,
  WarStackResponsive,
} from './stack-layout-values.js';
export {
  ALIGNS,
  ALIGN_CONTENTS,
  JUSTIFIES,
  alignCss,
  normalizeAlign,
  normalizeAlignContent,
  normalizeJustify,
} from './stack-alignment.js';
export type {
  WarStackAlign,
  WarStackAlignContent,
  WarStackJustify,
} from './stack-alignment.js';
export {
  DENSITIES,
  DENSITY_GAP,
  DENSITY_PADDING,
  DIVIDER_STYLES,
  PADDING_PRESETS,
  ROUNDED_PRESETS,
  THEMES,
  normalizeDensity,
  normalizeDividerStyle,
  normalizePadding,
  normalizeRounded,
  normalizeTheme,
  paddingCss,
  radiusCss,
} from './stack-appearance.js';
export type {
  WarStackDensity,
  WarStackDividerStyle,
  WarStackPaddingPreset,
  WarStackRounded,
  WarStackTheme,
} from './stack-appearance.js';
export {
  isEmptyItem,
} from './stack-items.js';
