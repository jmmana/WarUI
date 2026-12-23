import type { WarColorPicker } from './war-color-picker.js';
import { formatColor, tryParseColor } from './color-utils.js';

/**
 * Compatibility adapter for incremental migration. A separate entry point,
 * excluded from the core size budget; supported for at least two major versions.
 */
export const COMPAT_REMOVAL_POLICY =
  'Supported for at least 2 major versions after the first stable release.';
export interface LegacyProps {
  color?: string;
  onChange?: (
    payload: string | { hex: string; rgb: string; hsl: string },
  ) => void;
  onChangeComplete?: (
    payload: string | { hex: string; rgb: string; hsl: string },
  ) => void;
  disableAlpha?: boolean;
  presetColors?: string[];
}
export interface CompatOptions {
  payload?: 'string' | 'legacy';
  compatWarnings?: boolean;
  warn?: (message: string) => void;
}
/** Maps the legacy props to the current option names, warning on each. */
function translateLegacyProps(
  legacy: LegacyProps,
  warn: (prop: string, replacement: string) => void,
): Record<string, unknown> {
  const translated: Record<string, unknown> = {};
  if (legacy.color !== undefined) {
    translated.defaultValue = legacy.color;
    warn('color', 'defaultValue');
  }
  if (legacy.disableAlpha !== undefined) {
    translated.showAlpha = !legacy.disableAlpha;
    warn('disableAlpha', 'showAlpha');
  }
  if (legacy.presetColors) {
    translated.swatches = legacy.presetColors;
    warn('presetColors', 'swatches');
  }
  return translated;
}

/** Creates the mapper that shapes event payloads as text or the legacy object. */
function createPayloadMapper(options: CompatOptions) {
  return (value: string) => {
    if (options.payload !== 'legacy') return value;
    const r = tryParseColor(value);
    return r.ok
      ? {
          hex: formatColor(r.color, 'hex'),
          rgb: formatColor(r.color, 'rgb'),
          hsl: formatColor(r.color, 'hsl'),
        }
      : value;
  };
}

export function applyCompat(
  el: WarColorPicker,
  legacy: LegacyProps,
  options: CompatOptions = {},
) {
  const warned = new Set<string>();
  const warn = (prop: string, replacement: string) => {
    if (options.compatWarnings === false || warned.has(prop)) return;
    warned.add(prop);
    (options.warn ?? console.warn)(
      `WarColorPickerCompat: ${prop} is a legacy prop; use ${replacement}.`,
    );
  };
  const translated = translateLegacyProps(legacy, warn);
  Object.assign(el, translated);
  const payload = createPayloadMapper(options);
  const input = () => legacy.onChange?.(payload(el.currentValue));
  const done = () => legacy.onChangeComplete?.(payload(el.currentValue));
  if (legacy.onChange) warn('onChange', 'onInput');
  if (legacy.onChangeComplete) warn('onChangeComplete', 'onChangeComplete');
  el.addEventListener('valueInput', input);
  el.addEventListener('valueChange', done);
  return {
    translated,
    dispose() {
      el.removeEventListener('valueInput', input);
      el.removeEventListener('valueChange', done);
    },
  };
}
