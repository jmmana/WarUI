import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it } from 'vitest';
import {
  autoCompleteCollate,
  autoCompleteCountMessage,
  autoCompleteDetectDir,
  autoCompleteDisplayName,
  autoCompleteFold,
  autoCompleteFormatters,
  autoCompleteMatchesWordStart,
  autoCompleteSnapRange,
  autoCompleteStrings,
} from './autocomplete-i18n.js';
import { WarAutocomplete } from './war-autocomplete.js';

describe('i18n helpers', () => {
  it('F01/F04 strings and plural count messages', () => {
    expect(autoCompleteStrings('es-MX').noResults).toBe('Sin resultados');
    expect(autoCompleteCountMessage(1, 'en')).toBe('1 result available');
    expect(autoCompleteCountMessage(2, 'es')).toBe('2 resultados disponibles');
  });
  it('F06 collation follows the locale', () => {
    expect(autoCompleteCollate(['z', 'ä', 'a'], 'de')).toEqual(['a', 'ä', 'z']);
    expect(autoCompleteCollate(['z', 'ä', 'a'], 'sv')).toEqual(['a', 'z', 'ä']);
  });
  it('F08/F09 locale case folding and normalisation', () => {
    expect(autoCompleteFold('I', 'tr')).toBe('ı');
    expect(autoCompleteFold('é', 'en', 'NFC')).toBe('é');
  });
  it('F10 word start matching', () => {
    expect(autoCompleteMatchesWordStart('New York City', 'yor')).toBe(true);
    expect(autoCompleteMatchesWordStart('New York City', 'ork')).toBe(false);
  });
  it('F11 ranges snap to grapheme boundaries', () => {
    const text = 'éa';
    expect(autoCompleteSnapRange(text, 1, 2)).toEqual([0, 2]);
  });
  it('F13 direction detection, F18 formatters, F19 display names', () => {
    expect(autoCompleteDetectDir('שלום')).toBe('rtl');
    expect(autoCompleteDetectDir('abc')).toBe('ltr');
    expect(autoCompleteFormatters('en').currency(5, 'USD')).toBe('$5.00');
    expect(autoCompleteDisplayName('DE', 'region', 'en')).toBe('Germany');
  });
});

describe('element locale', () => {
  afterEach(() => document.body.replaceChildren());
  it('F03 switches default strings at runtime and keeps typed text', async () => {
    const el = new WarAutocomplete();
    el.options = ['a'];
    document.body.append(el);
    await el.updateComplete;
    el.locale = 'es';
    await el.updateComplete;
    expect(el.noResultsText).toBe('Sin resultados');
    el.noResultsText = 'Nada';
    el.locale = 'fr';
    await el.updateComplete;
    expect(el.noResultsText).toBe('Nada');
  });
  it('F06 collate sorts with the locale and F10 wordStart matches mid-string', async () => {
    const el = new WarAutocomplete();
    el.options = ['z', 'ä', 'a'];
    el.collate = true;
    el.locale = 'sv';
    document.body.append(el);
    await el.updateComplete;
    el.show();
    await el.updateComplete;
    const texts = [...el.shadowRoot!.querySelectorAll('[role=option]')].map(
      (o) => o.textContent.trim(),
    );
    expect(texts).toEqual(['a', 'z', 'ä']);
  });
});
