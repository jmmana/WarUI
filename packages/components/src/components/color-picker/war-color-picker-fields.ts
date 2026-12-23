import { type FieldsHost, features } from './features.js';
import { type TemplateResult, nothing, html } from 'lit';
import { WarColorPicker } from './war-color-picker.js';
import { rec } from './war-color-picker-fields-internals.js';
import { wirePaste, actions, copyColor, pasteColor } from './war-color-picker-fields-copy.js';
import { hexField } from './war-color-picker-fields-live.js';
import { channelFields, alphaField } from './war-color-picker-fields-channels.js';
import { CSS } from './war-color-picker-fields-models.js';
import { readText, type WarColorPickerParserPlugin, pluginsOf, registered, type WarColorPickerFormatterPlugin, revertFields } from './war-color-picker-fields-parse.js';

function render(host: FieldsHost): TemplateResult | undefined {
  const h = rec(host);
  wirePaste(host);
  const parts = [
    h.showHexField ? hexField(host) : nothing,
    h.showChannelFields ? channelFields(host) : nothing,
    h.showAlpha && h.showChannelFields ? alphaField(host) : nothing,
    actions(host),
  ];
  if (parts.every((p) => p === nothing)) return undefined;
  // A property binding: server rendering cannot bind text inside a style element.
  return html`<style .textContent=${String(CSS)}></style>
    <div class="fields" role="group" aria-label="Color fields">${parts}</div>`;
}


for (const [name, type] of [
  ['showHexField', Boolean],
  ['submitOnEnter', Boolean],
  ['hexFieldLabel', String],
  ['commitOn', String],
  ['showChannelFields', Boolean],
  ['channelModel', String],
  ['channelLabels', String],
  ['showSteppers', Boolean],
  ['scrubbable', Boolean],
  ['pointerLock', Boolean],
  ['scrubSensitivity', Number],
  ['step', Number],
  ['stepRepeatDelay', Number],
  ['stepRepeatInterval', Number],
  ['shiftStepMultiplier', Number],
  ['altStepMultiplier', Number],
  ['pageStep', Number],
  ['alphaFormat', String],
  ['channelUnits', String],
  ['allowUnitSuffix', Boolean],
  ['outOfRange', String],
  ['hueWrap', Boolean],
  ['invalidBehavior', String],
  ['showValidation', Boolean],
  ['validate', Object],
  ['validationMessages', Object],
  ['tolerantParsing', Boolean],
  ['acceptFormats', Object],
  ['strictParsing', Boolean],
  ['smartChannelPaste', Boolean],
  ['showCopyButton', Boolean],
  ['copyFormat', String],
  ['copyFormats', Object],
  ['showPasteButton', Boolean],
  ['pasteShortcut', Boolean],
  ['clipboardReadPermission', String],
  ['updateMode', String],
  ['debounceMs', Number],
  ['displayPrecision', Number],
  ['allowExpressions', Boolean],
  ['locale', String],
  ['numberFormat', Object],
  ['gamut', String],
  ['gamutMapping', String],
  ['preserveOriginalInput', Boolean],
  ['parsers', Object],
  ['formatters', Object],
  ['hexHashPrefix', Boolean],
  ['hexShorthandOutput', Boolean],
  ['forceAlphaHex', Boolean],
] as const)
  WarColorPicker.createProperty(name, {
    type,
    attribute:
      type === Object
        ? false
        : name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
  });

Object.defineProperty(WarColorPicker.prototype, 'parseColor', {
  value(this: FieldsHost, text: string) {
    const r = readText(this, text);
    return 'color' in r ? r : undefined;
  },
});

Object.defineProperties(WarColorPicker.prototype, {
  registerParser: {
    value(this: FieldsHost, plugin: WarColorPickerParserPlugin) {
      pluginsOf(this);
      registered.get(this)!.parsers.push(plugin);
      return () => {
        const list = registered.get(this)!.parsers;
        list.splice(list.indexOf(plugin) >>> 0, 1);
      };
    },
  },
  registerFormatter: {
    value(this: FieldsHost, plugin: WarColorPickerFormatterPlugin) {
      pluginsOf(this);
      registered.get(this)!.formatters.push(plugin);
      this.requestUpdate();
      return () => {
        const list = registered.get(this)!.formatters;
        list.splice(list.indexOf(plugin) >>> 0, 1);
        this.requestUpdate();
      };
    },
  },
  copy: {
    value(this: FieldsHost, format?: string) {
      return copyColor(this, format);
    },
  },
  paste: {
    value(this: FieldsHost) {
      return pasteColor(this);
    },
  },
});

Object.defineProperty(WarColorPicker.prototype, 'revert', {
  value(this: FieldsHost) {
    revertFields(this);
  },
});


features.fields = { render };
export type { WarColorPickerChannelModel, WarColorPickerCommitOn, WarColorPickerAlphaFormat, WarColorPickerInvalidBehavior } from './war-color-picker-fields-models.js';
export { channelValues, colorFromChannels } from './war-color-picker-fields-models.js';
export type { WarColorPickerParserPlugin, WarColorPickerFormatterPlugin } from './war-color-picker-fields-parse.js';
export { revertFields, readText } from './war-color-picker-fields-parse.js';
export { copyColor, pasteText, pasteColor } from './war-color-picker-fields-copy.js';
