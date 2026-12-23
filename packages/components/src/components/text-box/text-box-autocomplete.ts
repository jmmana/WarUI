/** Autocomplete tokens and their diagnostics, for apps. */

/** Builds an `autocomplete` value in the order the HTML standard requires. */
export function getAutocompleteToken(parts: {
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

/** Returns the problem of an `autocomplete` value for this field, if it has one. */
export function getAutocompleteDiagnosis(options: {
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
