import { WarColorPicker } from './war-color-picker.js';
import { type SwatchesHost, features } from './features.js';
import { type WarColorPickerImportFormat, importPalette } from './swatch-import.js';
import type { WarColorPickerColor } from './color.js';
import { clearRecent } from './war-color-picker-swatches-recents.js';
import { addCustom, moveCustom, removeCustom } from './war-color-picker-swatches-custom.js';
import { swatchList, focusSwatch } from './war-color-picker-swatches-select.js';
import { render } from './war-color-picker-swatches-grid.js';

for (const [name, type] of [
  ['swatchColumns', Number],
  ['keyboardWrap', String],
  ['swatchOnly', Boolean],
  ['swatchSearch', Boolean],
  ['swatchSearchPlaceholder', String],
  ['paletteDisplay', String],
  ['showScaleHeaders', Boolean],
  ['matrixOrientation', String],
  ['tokenSource', String],
  ['tokenPrefix', String],
  ['tokenScope', String],
  ['tokenOutput', String],
  ['tokenReferenceFormat', String],
  ['showRecent', Boolean],
  ['recentMax', Number],
  ['recentCommitOn', String],
  ['recentStorageKey', String],
  ['recentLabel', String],
  ['customLabel', String],
  ['allowCustomAdd', Boolean],
  ['allowCustomRemove', Boolean],
  ['allowCustomReorder', Boolean],
  ['customStorageKey', String],
  ['customMergeStrategy', String],
  ['allowDuplicates', Boolean],
  ['customMax', Number],
  ['paletteLayout', String],
  ['collapsibleGroups', Boolean],
  ['activePaletteId', String],
  ['autoActivateSelectedTab', Boolean],
  ['selectedPaletteId', String],
  ['swatchTooltip', Boolean],
  ['swatchTooltipDelay', Number],
  ['swatchShape', String],
  ['swatchGap', Number],
  ['selectedIndicator', String],
  ['showCheckerboard', Boolean],
  ['showNoColor', Boolean],
  ['noColorValue', String],
  ['noColorLabel', String],
  ['noColorPosition', String],
  ['allowCustomValue', Boolean],
] as const)
  WarColorPicker.createProperty(name, {
    type,
    attribute: name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
  });

for (const name of [
  'swatches',
  'swatchFilter',
  'swatchTemplate',
  'recentColors',
  'recentStorage',
  'customSwatches',
  'customStorage',
  'migrateStorage',
  'palettes',
  'swatchTooltipFormat',
  'swatchAriaLabel',
  'swatchSize',
  'indicatorContrastColors',
])
  WarColorPicker.createProperty(name, { attribute: false });

Object.defineProperties(WarColorPicker.prototype, {
  importPalette: {
    value(
      this: SwatchesHost,
      data: unknown,
      format: WarColorPickerImportFormat,
    ) {
      return importPalette(data, format, (text) =>
        Boolean(this.parseAny(text)),
      );
    },
  },
  clearRecent: {
    value(this: SwatchesHost) {
      clearRecent(this);
    },
  },
  addCustomSwatch: {
    value(this: SwatchesHost, color?: string | WarColorPickerColor) {
      return addCustom(this, color);
    },
  },
  moveCustomSwatch: {
    value(this: SwatchesHost, from: number, to: number) {
      return moveCustom(this, from, to);
    },
  },
  removeCustomSwatch: {
    value(this: SwatchesHost, index: number) {
      return removeCustom(this, index);
    },
  },
});

Object.defineProperty(WarColorPicker.prototype, 'focusSwatch', {
  value(this: SwatchesHost, index: number) {
    const list = swatchList(this);
    if (list.length)
      focusSwatch(this, Math.min(list.length - 1, Math.max(0, index)));
  },
});


features.swatches = { render };
export type { WarColorPickerSwatchInput, WarColorPickerSwatchEntry, WarColorPickerSwatch } from './war-color-picker-swatches-internals.js';
export { cssHex, colorKey } from './war-color-picker-swatches-internals.js';
export { swatchList, selectedIndex, nextIndex } from './war-color-picker-swatches-select.js';
export type { WarColorPickerPalette } from './war-color-picker-swatches-appearance.js';
export { indicatorColor } from './war-color-picker-swatches-appearance.js';
export { addCustom, removeCustom, moveCustom } from './war-color-picker-swatches-custom.js';
