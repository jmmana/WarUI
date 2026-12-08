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

/** Builds an `autocomplete` value in the order the HTML standard requires. */
export function autocompleteToken(parts: {
  field: string;
  section?: string;
  address?: 'shipping' | 'billing';
  contact?: 'home' | 'work' | 'mobile';
  webauthn?: boolean;
}): string {
  return [
    parts.section && `section-${parts.section}`,
    parts.address,
    parts.contact,
    parts.field,
    parts.webauthn && 'webauthn',
  ]
    .filter(Boolean)
    .join(' ');
}

export function diagnoseAutocomplete(options: {
  type: string;
  autocomplete: string;
  name: string;
  suggestions: boolean;
}): string[] {
  const found: string[] = [];
  const token = options.autocomplete;
  if (options.type === 'password' && !token.includes('password'))
    found.push(
      'Password fields need autocomplete="current-password" or "new-password".',
    );
  if (token && token !== 'off' && !options.name)
    found.push('Autofill needs a name attribute.');
  if (options.suggestions && token && token !== 'off')
    found.push('Suggestions and browser autofill will compete; use "off".');
  return found;
}

/** What a suggestion popup needs from the field. */
export interface WarTextBoxInputAdapter {
  anchor: HTMLElement;
  getValue(): string;
  setValue(value: string): void;
  focus(): void;
  getSelection(): { start: number; end: number };
}
