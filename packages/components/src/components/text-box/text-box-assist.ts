/** Autofill, purpose presets, suggestion adapters and diagnostics. */

export interface WarTextBoxPurpose {
  type?: string;
  autocomplete: string;
  inputmode?: string;
  enterkeyhint?: string;
  autocapitalize?: string;
  spellcheck?: string;
}

const plain = { autocapitalize: 'none', spellcheck: 'false' };

export const textBoxPurposes: Readonly<Record<string, WarTextBoxPurpose>> = {
  email: { autocomplete: 'email', inputmode: 'email', ...plain },
  username: { autocomplete: 'username', ...plain },
  'current-password': { autocomplete: 'current-password', ...plain },
  'new-password': { autocomplete: 'new-password', ...plain },
  'one-time-code': {
    autocomplete: 'one-time-code',
    inputmode: 'numeric',
    enterkeyhint: 'done',
    ...plain,
  },
  name: { autocomplete: 'name', autocapitalize: 'words' },
  tel: { autocomplete: 'tel', inputmode: 'tel' },
  url: { autocomplete: 'url', inputmode: 'url', ...plain },
  search: { autocomplete: 'off', enterkeyhint: 'search', inputmode: 'search' },
};

/** What a suggestion popup needs from the field. */
export interface WarTextBoxInputAdapter {
  anchor: HTMLElement;
  getValue(): string;
  setValue(value: string): void;
  focus(): void;
  getSelection(): { start: number; end: number };
}

export { getAutocompleteToken as autocompleteToken, getAutocompleteDiagnosis as diagnoseAutocomplete } from './text-box-autocomplete.js';
