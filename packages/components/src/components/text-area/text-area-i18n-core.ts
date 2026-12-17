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
  normalizeBidi,
  normalizeUnitSystem,
  normalizeWritingMode,
  validBcp47Locale,
  withNumberingSystem,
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
  truncateBidiMiddle,
  abbreviateTextAreaLabel,
  sortTextAreaLabels,
  toPseudoLocaleText,
  hasTallScript,
} from './text-area-i18n-labels.js';
