/** `war-color-picker` with every optional module loaded up front. */
import './war-color-picker-layout.js';
import './war-color-picker-disc.js';
import './war-color-picker-overlay.js';
import './war-color-picker-responsive.js';
import './formats.js';
import './war-color-picker-fields.js';
import './war-color-picker-swatches.js';
import './swatch-import.js';
import './war-color-picker-intel.js';
import './war-color-picker-safe.js';
import './war-color-picker-gradient.js';
import './war-color-picker-gamut.js';
import './war-color-picker-state.js';
import './war-color-picker-a11y.js';
import './war-color-picker-a11y-ui.js';
import './war-color-picker-placement.js';
import './war-color-picker-i18n.js';
import './war-color-picker-i18n-names.js';
import './war-color-picker-i18n-ui.js';
import './war-color-picker-theme.js';
import './war-color-picker-pointer.js';
import './war-color-picker-popover.js';
import './war-color-picker-render.js';
import './war-color-picker-perf.js';
import './war-color-picker-devx.js';
import { WarColorPicker as Component } from './war-color-picker.js';

// Declared here, not re-exported: a bundler that skips a plain re-export module
// must still run this one, and with it the imports above.
export const WarColorPicker = Component;
export type WarColorPicker = Component;
