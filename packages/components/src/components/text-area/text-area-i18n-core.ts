export {
  TEXT_AREA_BIDI_MODES,
  TEXT_AREA_UNIT_SYSTEMS,
  TEXT_AREA_WRITING_MODES,
} from './text-area-i18n-types.js';
export type {
  WarTextAreaBidi,
  WarTextAreaUnitSystem,
  WarTextAreaWritingMode,
  WarTextAreaLocaleChangeDetail,
  WarTextAreaNumberOptions,
  WarTextAreaDateOptions,
  WarTextAreaQuantityOptions,
} from './text-area-i18n-types.js';
export {
  getNormalizedBidi, getNormalizedBidi as normalizeBidi,
  getNormalizedUnitSystem, getNormalizedUnitSystem as normalizeUnitSystem,
  getNormalizedWritingMode, getNormalizedWritingMode as normalizeWritingMode,
  getValidBcp47Locale, getValidBcp47Locale as validBcp47Locale,
  applyNumberingSystem, applyNumberingSystem as withNumberingSystem,
  parseLocalizedNumber,
  formatTextAreaNumber,
} from './text-area-i18n-normalize.js';
export {
  formatTextAreaQuantity,
  formatTextAreaDate,
  getLocaleWeekStart,
  formatTextAreaMessage,
} from './text-area-i18n-format.js';
export {
  getTruncatedBidiMiddle, getTruncatedBidiMiddle as truncateBidiMiddle,
  getAbbreviatedTextAreaLabel, getAbbreviatedTextAreaLabel as abbreviateTextAreaLabel,
  getSortedTextAreaLabels, getSortedTextAreaLabels as sortTextAreaLabels,
  getPseudoLocaleText, getPseudoLocaleText as toPseudoLocaleText,
  hasTallScript,
} from './text-area-i18n-labels.js';
