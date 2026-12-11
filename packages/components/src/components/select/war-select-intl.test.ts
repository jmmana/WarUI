import { describe, expect, it } from 'vitest';
import {
  formatOptionLabel,
  graphemeSafeRange,
  isolateSelectBidi,
  loadSelectLocale,
  selectLocaleChain,
  selectMirrorsInRtl,
  popupInlineAlign,
  pseudoLocalizeSelect,
  registerSelectLocale,
  selectSearchDirection,
  translateSelect,
} from './select-intl.js';

describe('WarSelect internationalisation', () => {
  it('SELE-A18-F02 lazy packs and F24 fallback chain with missing-key reports', async () => {
    registerSelectLocale('fr', () => Promise.resolve({ clear: 'Effacer' }));
    await loadSelectLocale('fr-CA');
    const missing: string[] = [];
    const defaults = { clear: 'Clear', open: 'Open' };
    expect(selectLocaleChain('fr-CA')).toEqual(['fr-ca', 'fr', 'en']);
    expect(translateSelect('fr-CA', 'clear', defaults)).toBe('Effacer');
    expect(
      translateSelect('fr-CA', 'open', defaults, (k) => missing.push(k)),
    ).toBe('Open');
    expect(missing).toEqual(['open']);
  });

  it('SELE-A18-F27 pseudo-localizes', () => {
    expect(pseudoLocalizeSelect('Open')).toMatch(/^\[Öpéñ~+\]$/);
    expect(pseudoLocalizeSelect('Open', true)).toContain('‮');
  });

  it('SELE-A18-F10 never splits a grapheme', () => {
    const text = 'éclair';
    const range = graphemeSafeRange(text, 'e')!;
    expect(range[1]).toBe(2);
  });

  it('SELE-A18-F12 F14 F15 F17 direction rules', () => {
    expect(selectMirrorsInRtl('arrow-next')).toBe(true);
    expect(selectMirrorsInRtl('check')).toBe(false);
    expect(popupInlineAlign('rtl')).toBe('right');
    expect(isolateSelectBidi('abc')).toBe('⁨abc⁩');
    expect(selectSearchDirection('مرحبا')).toBe('rtl');
    expect(selectSearchDirection('hello', 'rtl')).toBe('ltr');
    expect(selectSearchDirection('', 'rtl')).toBe('rtl');
  });

  it('SELE-A18-F23 formats labels with the locale', () => {
    expect(formatOptionLabel(1234.5, 'de-DE')).toBe('1.234,5');
  });
});
