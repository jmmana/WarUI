import { describe, expect, it } from 'vitest';
import { loadLanguagePack, validateLanguagePack } from './language-pack.js';

const ref = { rows: '{n} rows', clear: 'Clear' };

describe('language pack', () => {
  it('accepts a complete pack', () => {
    expect(
      validateLanguagePack(
        { locale: 'es', messages: { rows: '{n} filas', clear: 'Limpiar' } },
        ref,
      ),
    ).toEqual([]);
  });
  it('reports every kind of issue', () => {
    const codes = validateLanguagePack(
      { locale: 'not a tag!', messages: { rows: '{m} filas', extra: 'x' } },
      ref,
    ).map((i) => i.code);
    expect(codes).toEqual([
      'locale',
      'placeholder',
      'missing-key',
      'unknown-key',
    ]);
    expect(
      validateLanguagePack(
        { locale: 'es', messages: { rows: ' ', clear: 'x' } },
        ref,
      )[0]!.code,
    ).toBe('empty');
  });
  it('loads with fallback for missing keys and throws on blocking issues', () => {
    expect(
      loadLanguagePack({ locale: 'es', messages: { rows: '{n} filas' } }, ref),
    ).toEqual({ rows: '{n} filas', clear: 'Clear' });
    expect(() =>
      loadLanguagePack(
        { locale: 'es', messages: { rows: 'sin marcador' } },
        ref,
      ),
    ).toThrow(/Placeholders/);
  });
});
