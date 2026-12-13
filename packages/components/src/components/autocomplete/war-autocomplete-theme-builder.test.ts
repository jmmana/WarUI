import { afterEach, describe, expect, it } from 'vitest';
import {
  autoCompleteContrastRatio,
  autoCompleteDefineTheme,
  autoCompleteExportTokens,
  autoCompleteImportTokens,
  autoCompleteResolveTheme,
  autoCompleteValidateContrast,
} from './autocomplete-theme.js';
import { WarAutocomplete } from './war-autocomplete.js';

afterEach(() => document.body.replaceChildren());

describe('A17 theme builder', () => {
  it('F25 contrast ratio and validation', () => {
    expect(autoCompleteContrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 0);
    expect(autoCompleteContrastRatio('red', '#fff')).toBeUndefined();
    const out = autoCompleteValidateContrast(
      { a: '#777777', b: '#ffffff', c: '#000000' },
      [
        ['a', 'b'],
        ['c', 'b'],
      ],
    );
    expect(out.map((r) => r.pass)).toEqual([false, true]);
  });
  it('F17 defineTheme resolves extends and setTheme applies tokens', () => {
    autoCompleteDefineTheme('base-x', {
      tokens: { 'war-a': '1px', 'war-b': '2px' },
    });
    autoCompleteDefineTheme('child-x', {
      extends: 'base-x',
      tokens: { 'war-b': '3px' },
    });
    expect(autoCompleteResolveTheme('child-x')).toEqual({
      '--war-a': '1px',
      '--war-b': '3px',
    });
    const el = new WarAutocomplete();
    document.body.append(el);
    el.setTheme('child-x');
    expect(el.style.getPropertyValue('--war-b')).toBe('3px');
  });
  it('F26 export and import round trip', () => {
    const el = new WarAutocomplete();
    document.body.append(el);
    el.setTokens({ 'war-x': '4px' });
    const json = el.exportTokens('json');
    expect(autoCompleteImportTokens(json)).toEqual({ '--war-x': '4px' });
    expect(el.exportTokens('css')).toContain('--war-x: 4px;');
    expect(
      autoCompleteExportTokens({ '--a': '1' }, 'snippet', 'mine'),
    ).toContain('"mine"');
    expect(autoCompleteImportTokens('{"schema":2}')).toBeUndefined();
    expect(el.importTokens('nope')).toBe(false);
  });
});
