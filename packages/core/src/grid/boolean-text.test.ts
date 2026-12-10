import { describe, expect, it } from 'vitest';
import { booleanWords, parseBooleanText } from './boolean-text.js';

describe('boolean text', () => {
  it('parses localized words', () => {
    expect(parseBooleanText('Sí', 'es')).toBe(true);
    expect(parseBooleanText(' NEIN ', 'de-DE')).toBe(false);
    expect(parseBooleanText('oui', 'fr')).toBe(true);
  });
  it('always accepts English words and rejects unknown text', () => {
    expect(parseBooleanText('yes', 'es')).toBe(true);
    expect(parseBooleanText('maybe', 'en')).toBeUndefined();
    expect(parseBooleanText('', 'en')).toBeUndefined();
  });
  it('lists words for a language', () => {
    expect(booleanWords('xx').yes).toContain('true');
  });
});
