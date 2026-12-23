import { textBoxPurposes } from '../text-box-assist.js';
import type { TextBoxHost } from '../text-box-host.js';

/** Sets the purpose presets and the delegated ARIA on the native field. */
export function apply(host: TextBoxHost): void {
  const input = host.inputElement;
  if (!input) return;
  const preset = textBoxPurposes[host.purpose];
  const set = (name: string, own: string, value?: string) => {
    if (!own && value) input.setAttribute(name, value);
  };
  if (preset) {
    set('autocomplete', host.autocomplete, preset.autocomplete);
    set('inputmode', host.inputMode, preset.inputmode);
    set('enterkeyhint', host.enterKeyHint, preset.enterkeyhint);
    set('autocapitalize', host.autocapitalize, preset.autocapitalize);
    set('spellcheck', host.spellCheck, preset.spellcheck);
  }
  for (const name of host.delegated) input.removeAttribute(name);
  const aria = host.ariaDelegate ?? {};
  host.delegated = Object.keys(aria);
  for (const [name, value] of Object.entries(aria))
    input.setAttribute(name, value);
  // A custom popup and the browser's own must not both open.
  if (aria['role'] === 'combobox' && !host.autocomplete && !preset)
    input.setAttribute('autocomplete', 'off');
}
