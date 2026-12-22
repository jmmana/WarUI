/** Attribute sets that cover the visual states, for screenshot tests. */
export const signaturePadReferenceStates: readonly Record<string, string>[] = [
  {},
  { 'signature-line': '' },
  { ruling: 'ruled' },
  { disabled: '' },
  { readonly: '', signer: 'Ada Lovelace', 'signed-at': '2026-01-15' },
  { required: '', 'min-strokes': '2' },
  { mode: 'type', 'typed-name': 'Ada Lovelace' },
  { 'low-vision': '' },
  { loading: '' },
];
