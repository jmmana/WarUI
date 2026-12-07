import { afterEach, expect, test } from 'vitest';
import {
  abbreviateIconButtonLabel,
  formatIconButtonDate,
  formatIconButtonNumber,
  iconButtonLocaleDirection,
  iconButtonPluralCategory,
  isolateBidi,
  parseIconButtonNumber,
  pseudoLocalize,
  setIconButtonMessages,
  sortIconButtonLabels,
  truncateMiddle,
} from './icon-button-i18n.js';
import { WarIconButton } from './war-icon-button.js';

async function add(attrs: Record<string, string> = {}): Promise<WarIconButton> {
  const el = new WarIconButton();
  el.setAttribute('label', 'Like');
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const part = (el: WarIconButton, name: string): HTMLElement | null =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part=${name}]`);

afterEach(() => {
  document.body.replaceChildren();
});

test('numbers follow locale, notation and numbering system', () => {
  expect(formatIconButtonNumber(1234.5, { locale: 'de-DE' })).toBe('1.234,5');
  expect(
    formatIconButtonNumber(1500, { locale: 'en', format: 'compact' }),
  ).toBe('1.5K');
  expect(
    formatIconButtonNumber(7, { locale: 'en', numberingSystem: 'arab' }),
  ).toBe('٧');
  expect(
    formatIconButtonNumber(5, {
      locale: 'en',
      format: 'currency',
      currency: 'EUR',
    }),
  ).toContain('5');
  expect(parseIconButtonNumber('٢٠٢٦')).toBe(2026);
});

test('dates, direction and plural categories', () => {
  const d = new Date(Date.UTC(2026, 11, 7, 15, 30));
  expect(
    formatIconButtonDate(d, { locale: 'en-US', timeZone: 'UTC' }),
  ).toContain('3:30');
  expect(
    formatIconButtonDate(new Date(d.getTime() - 3600e3), {
      locale: 'en',
      dateFormat: 'relative',
      now: d,
    }),
  ).toBe('1 hour ago');
  expect(iconButtonLocaleDirection('ar-EG')).toBe('rtl');
  expect(iconButtonLocaleDirection('es')).toBe('ltr');
  expect(iconButtonPluralCategory(1, 'en')).toBe('one');
  expect(iconButtonPluralCategory(5, 'en')).toBe('other');
});

test('text helpers never alter content', () => {
  expect(isolateBidi('abc').includes('abc')).toBe(true);
  expect(truncateMiddle('abcdefghij', 5)).toBe('ab…ij');
  expect(truncateMiddle('abc', 5)).toBe('abc');
  expect(pseudoLocalize('Save {n}')).toContain('{n}');
  expect(pseudoLocalize('x', true).startsWith('[!')).toBe(true);
  expect(sortIconButtonLabels(['z', 'ä', 'a'], 'sv')).toEqual(['a', 'z', 'ä']);
  expect(abbreviateIconButtonLabel('abcdefgh', 4, 'en')).toBe('abc…');
});

test('badge uses locale formatting and localechange fires', async () => {
  const el = await add({ badge: '1234', locale: 'de-DE' });
  expect(part(el, 'badge')?.textContent).toBe('1.234');
  let detail: { locale: string; dir: string } | undefined;
  el.addEventListener('war-icon-button-localechange', (e) => {
    detail = (e as CustomEvent<{ locale: string; dir: string }>).detail;
  });
  el.locale = 'ar-EG';
  await el.updateComplete;
  expect(detail?.dir).toBe('rtl');
});

test('messages can be replaced and pseudo-locale marks text', async () => {
  const rejected = setIconButtonMessages('fr', {
    iconButtonStatePressed: 'actif',
    bad: '{oops',
  });
  expect(Object.keys(rejected)).toEqual(['bad']);
  const el = await add({ toggle: '', active: '', lang: 'fr' });
  await new Promise((r) => setTimeout(r, 0));
  await el.updateComplete;
  expect(el.describe()).toContain('actif');
  const p = await add({ 'pseudo-locale': '', 'show-label': '' });
  expect(part(p, 'label')?.textContent?.startsWith('[')).toBe(true);
});

test('empty slot renders only without icon or label', async () => {
  const mk = async (attrs: Record<string, string>): Promise<WarIconButton> => {
    const el = new WarIconButton();
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    const s = document.createElement('span');
    s.slot = 'empty';
    el.append(s);
    document.body.append(el);
    await el.updateComplete;
    return el;
  };
  expect(
    (await mk({})).shadowRoot!.querySelector('slot[name=empty]'),
  ).not.toBeNull();
  expect(
    (await mk({ label: 'Hi' })).shadowRoot!.querySelector('slot[name=empty]'),
  ).toBeNull();
});
