import { type SwatchesHost, features } from './features.js';
import { WarColorPicker } from './war-color-picker.js';
import { rec, str } from './war-color-picker-a11y-ui-internals.js';
import { pop, wireOverlay } from './war-color-picker-a11y-ui-overlay.js';
import { wirePointer, stepButtons, wireSwatches, swatchSemantics } from './war-color-picker-a11y-ui-gestures.js';
import { sync } from './war-color-picker-a11y-ui-environment.js';

export function label(host: SwatchesHost): void {
  const trigger =
    host.shadowRoot?.querySelector<HTMLElement>('.trigger .swatch');
  const r = rec(host);
  if (!trigger || (!r.triggerLabel && !r.colorNameMode)) return;
  const name = (host as unknown as { getColorName(): string }).getColorName();
  const text = `${str(r.triggerLabel, 'Choose color')}${name ? `: ${name}` : ''}`;
  if (trigger.getAttribute('aria-label') !== text)
    trigger.setAttribute('aria-label', text);
}

for (const name of [
  'initialFocus',
  'returnFocus',
  'triggerLabel',
  'trapFocus',
  'inertBackground',
  'tabOrder',
  'onFocusEscapeAttempt',
  'closeOnBlur',
])
  WarColorPicker.createProperty(name, { attribute: false });

Object.defineProperty(WarColorPicker.prototype, 'close', {
  value(this: SwatchesHost, reason = 'programmatic') {
    pop(this).requestOpen(false, reason);
  },
});

features.after.push((host) => {
  wirePointer(host);
  stepButtons(host);
  wireSwatches(host);
  swatchSemantics(host);
  wireOverlay(host);
  label(host);
});

features.after.push(sync);

