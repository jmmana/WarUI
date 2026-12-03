import { expect, it, vi } from 'vitest';
import { GridConfigError } from './create-grid.js';
import { createGridLocale, gridEnglishCatalog } from './locale.js';

const de = { 'pager.next': 'Weiter', 'pager.status': 'Seite {page} von {pages}' };

it('always resolves the bundled English catalog', () => {
  const l = createGridLocale();
  expect(l.getLocale()).toBe('en');
  expect(l.t('pager.next')).toBe('Next');
  expect(l.t('pager.status', { page: 2, pages: 5 })).toBe('Page 2 of 5');
  expect(l.t('unknown.key')).toBe('unknown.key');
});

it('routes every built-in key through the active catalog', () => {
  const l = createGridLocale({ locale: 'xx' });
  const marked: Record<string, string> = {};
  for (const key of Object.keys(gridEnglishCatalog)) marked[key] = `[xx]${key}`;
  l.registerLocale('xx', marked);
  for (const key of Object.keys(gridEnglishCatalog))
    expect(l.t(key, { column: 'c', page: 1, pages: 1 })).toBe(`[xx]${key}`);
});

it('fires localeChanged once with previous and next and normalizes casing', () => {
  const onLocaleChanged = vi.fn();
  const l = createGridLocale({ onLocaleChanged });
  l.registerLocale('de-DE', de);
  l.setLocale('DE-de');
  l.setLocale('de-DE');
  expect(onLocaleChanged).toHaveBeenCalledTimes(1);
  expect(onLocaleChanged).toHaveBeenCalledWith({ previous: 'en', next: 'de-DE' });
  expect(l.t('pager.next')).toBe('Weiter');
  expect(l.t('pager.previous')).toBe('Previous');
});

it('falls back to en with one warning for an invalid tag', () => {
  const onWarning = vi.fn();
  const l = createGridLocale({ locale: 'not a tag!', onWarning });
  expect(l.getLocale()).toBe('en');
  expect(onWarning).toHaveBeenCalledTimes(1);
  expect(() => l.registerLocale('###', {})).toThrow(GridConfigError);
});

it('works when the locale is set before the catalog is registered', () => {
  const l = createGridLocale({ locale: 'de' });
  expect(l.t('pager.next')).toBe('Next');
  l.registerLocale('de', de);
  expect(l.t('pager.next')).toBe('Weiter');
});

it('propagates lang to bound roots and supports raw keys', () => {
  const root = document.createElement('div');
  const l = createGridLocale();
  const release = l.bindRoot(root);
  expect(root.getAttribute('lang')).toBe('en');
  l.setLocale('ar-EG');
  expect(root.getAttribute('lang')).toBe('ar-EG');
  release();
  l.setLocale('fr');
  expect(root.getAttribute('lang')).toBe('ar-EG');
  l.setRawKeys(true);
  expect(l.t('pager.next')).toBe('pager.next');
});
