import { expect, it, vi } from 'vitest';
import { createGridLocale, type MissingTranslation } from './locale.js';

it('walks exact tag, subtags, fallbackLocales, then en', () => {
  const l = createGridLocale({ locale: 'fr-CA', fallbackLocales: ['de-AT'] });
  expect(l.getResolvedLocaleChain()).toEqual([
    'fr-CA',
    'fr',
    'de-AT',
    'de',
    'en',
  ]);
});

it('resolves script subtags before the language', () => {
  const l = createGridLocale({ locale: 'zh-Hant-TW' });
  expect(l.getResolvedLocaleChain()).toEqual([
    'zh-Hant-TW',
    'zh-Hant',
    'zh',
    'en',
  ]);
  l.registerLocale('zh', { 'pager.next': 'zh' });
  l.registerLocale('zh-Hant', { 'pager.next': 'hant' });
  expect(l.t('pager.next')).toBe('hant');
});

it('de-duplicates circular fallback lists', () => {
  const l = createGridLocale({
    locale: 'fr',
    fallbackLocales: ['fr', 'en', 'fr', 'en-US'],
  });
  expect(l.getResolvedLocaleChain()).toEqual(['fr', 'en', 'en-US']);
});

it('takes untranslated keys from the fuller catalog', () => {
  const l = createGridLocale({ locale: 'fr-CA' });
  l.registerLocale('fr', {
    'pager.next': 'Suivant',
    'pager.previous': 'Précédent',
  });
  l.registerLocale('fr-CA', { 'pager.next': 'Suivant CA' });
  expect(l.t('pager.next')).toBe('Suivant CA');
  expect(l.t('pager.previous')).toBe('Précédent');
});

it('reports each missing key once per locale and keeps empty strings', () => {
  const events: MissingTranslation[] = [];
  const l = createGridLocale({
    locale: 'fr',
    onMissingTranslation: (e) => events.push(e),
  });
  l.registerLocale('fr', { 'pager.next': '' });
  expect(l.t('pager.next')).toBe('');
  expect(events).toEqual([]);
  expect(l.t('pager.previous')).toBe('Previous');
  l.t('pager.previous');
  l.t('nope');
  expect(events.map((e) => e.key)).toEqual(['pager.previous', 'nope']);
  expect(events[0]?.chain).toEqual(['fr', 'en']);
  l.setLocale('de');
  l.t('nope');
  expect(events).toHaveLength(3);
});

it('does not report English keys for an English locale', () => {
  const hook = vi.fn();
  createGridLocale({ onMissingTranslation: hook }).t('pager.next');
  expect(hook).not.toHaveBeenCalled();
});

it('strict mode renders markers and never throws', () => {
  const l = createGridLocale({
    locale: 'fr',
    strictTranslations: true,
    onMissingTranslation: () => {
      throw new Error('hook');
    },
  });
  const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  expect(l.t('pager.next')).toBe('⟦pager.next⟧');
  spy.mockRestore();
  l.setStrictTranslations(false);
  expect(l.t('pager.next')).toBe('Next');
});

it('exposes lang for strings from another language', () => {
  const l = createGridLocale({ locale: 'fr-CA', fallbackLocales: ['de'] });
  l.registerLocale('fr', { 'pager.next': 'Suivant' });
  l.registerLocale('de', { 'pager.previous': 'Zurück' });
  expect(l.getStringLang('pager.next')).toBeUndefined();
  expect(l.getStringLang('pager.previous')).toBe('de');
  expect(l.getStringLang('sort.clear')).toBeUndefined();
});
