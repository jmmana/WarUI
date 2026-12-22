import type * as Mask from './features/mask.js';
import type * as Testing from './features/testing.js';
import { themeTokens } from './text-box-theme.js';
import { textBoxPurposes } from './text-box-assist.js';
import { types } from './text-box-constants.js';
import type { TextBoxHost } from './text-box-host.js';
import type { WarTextBox } from './war-text-box.js';

/** Handles dependency callback for WarTextBox. */
export function dependency(host: TextBoxHost, event: Event): void {
  const source = event.target as { name?: string };
  if (
    source !== host &&
    source.name &&
    host.dependsOn.split(' ').includes(source.name)
  ) {
    host.sync();
    host.requestUpdate();
  }
}

/** Executes reflectStates for WarTextBox. @exception default-path */
export function reflectStates(host: TextBoxHost, invalid: boolean): void {
  const states = {
    invalid,
    filled: Boolean(host.text),
    focused: host.focused,
    readonly: host.readonly,
    disabled: host.blocked,
    dirty: host.dirty,
    touched: host.touched,
    pristine: !host.dirty,
    pending: host.pending,
  };
  host.dataset['validationState'] = host.validationState;
  for (const [name, on] of Object.entries(states)) {
    host.toggleAttribute(`data-${name}`, on);
    try {
      if (on) host.internals?.states?.add(name);
      else host.internals?.states?.delete(name);
    } catch {
      // Older engines require dashed idents; the attributes still work.
    }
  }
}

/** Executes applyTheme for WarTextBox. @exception default-path */
export function applyTheme(host: TextBoxHost): void {
  for (const token of host.themed) host.style.removeProperty(token);
  const tokens = themeTokens(host.theme);
  host.themed = Object.keys(tokens);
  for (const [token, value] of Object.entries(tokens))
    host.style.setProperty(token, value);
}

/** Executes applyAssist for WarTextBox. @exception default-path */
export function applyAssist(host: TextBoxHost): void {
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
  host.feature<typeof Testing>('testing')?.apply(host);
}

/** Executes applyPartClasses for WarTextBox. @exception default-path */
export function applyPartClasses(host: TextBoxHost): void {
  for (const [part, classes] of Object.entries(host.partClasses ?? {}))
    host.renderRoot
      .querySelector(`[part~="${part}"]`)
      ?.classList.add(...classes.split(' ').filter(Boolean));
}

/** Computes shownText for WarTextBox. @exception default-path */
export function shownText(host: TextBoxHost): string {
  return host.text;
}

/** Computes maskHint for WarTextBox. */
export function maskHint(host: TextBoxHost): string | undefined {
  return host.mask
    ? host.feature<typeof Mask>('mask')?.hint(host as unknown as WarTextBox)
    : undefined;
}

/** Computes inputElement for WarTextBox. @exception default-path */
export function inputElement(host: TextBoxHost): HTMLInputElement | null {
  // A textarea shares the text selection API host class relies on.
  return (
    host.renderRoot?.querySelector<HTMLInputElement>('input, textarea') ??
    null
  );
}

/** Computes inputType for WarTextBox. @exception default-path */
export function inputType(host: TextBoxHost): string {
  if (host.revealed && host.type === 'password') return 'text';
  return types.includes(host.type) ? host.type : 'text';
}

/** Computes showsInvalid for WarTextBox. @exception default-path */
export function showsInvalid(host: TextBoxHost): boolean {
  // Nothing new is reported while an input method is composing.
  if (host.composing) return host.reportedInvalid;
  if (host.invalid !== undefined) return host.invalid;
  if (host.errorText) return true;
  if (host.hostInvalid !== null && host.hostInvalid !== undefined)
    return host.hostInvalid !== 'false';
  return host.showErrors && !host.blocked && !host.validity.valid;
}
