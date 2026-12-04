import { afterEach, expect, test } from 'vitest';
import { WarBadge } from './war-badge.js';

async function add(
  attributes: Record<string, string> = {},
  props: Record<string, unknown> = {},
): Promise<WarBadge> {
  const badge = new WarBadge();
  for (const [name, value] of Object.entries(attributes))
    badge.setAttribute(name, value);
  Object.assign(badge, props);
  document.body.append(badge);
  await badge.updateComplete;
  return badge;
}

function shown(badge: WarBadge): string {
  return (
    badge.shadowRoot?.querySelector('[part="label"]')?.textContent?.trim() ?? ''
  );
}

afterEach(() => {
  document.body.replaceChildren();
});

test('BADG-A07-F01: dir rtl mirrors the layout and auto follows the text', async () => {
  const rtl = await add({ dir: 'rtl', value: '3' });
  expect(rtl.direction).toBe('rtl');
  expect((await add({ dir: 'ltr' })).direction).toBe('ltr');
  const auto = await add({ dir: 'auto', text: 'مرحبا' });
  expect(auto.dir).toBe('auto');
  expect(rtl.arrowMove('ArrowLeft')).toBe('next');
});

test('BADG-A07-F02: messages and setMessages translate and report invalid keys', async () => {
  const badge = await add({ lang: 'de', dot: '' });
  expect(badge.formatMessage('badgeDismiss')).toBe('Dismiss');
  const rejected = badge.setMessages('de', { badgeDismiss: 'Schliessen' });
  expect(rejected).toEqual({});
  expect(badge.formatMessage('badgeDismiss')).toBe('Schliessen');
  const bad = badge.setMessages('de', { badgeNew: 42 });
  expect(Object.keys(bad)).toContain('badgeNew');
});

test('BADG-A07-F03: locale formatting and numberFormat', async () => {
  const badge = await add({
    value: '1234',
    max: '100000',
    format: 'locale',
    locale: 'de-DE',
  });
  expect(shown(badge)).toBe('1.234');
  badge.numberFormat = { notation: 'compact' };
  await badge.updateComplete;
  expect(shown(badge)).not.toBe('1.234');
  expect(badge.value).toBe(1234);
});

test('BADG-A07-F04: dates use calendar, format and time zone', async () => {
  const badge = await add({
    date: '2026-03-14T23:30:00Z',
    locale: 'en-US',
    'time-zone': 'Asia/Tokyo',
  });
  badge.dateFormat = { dateStyle: 'medium' };
  await badge.updateComplete;
  expect(shown(badge)).toContain('15');
  badge.setAttribute('calendar', 'not-a-calendar');
  await badge.updateComplete;
  expect(shown(badge)).toContain('15');
});

test('BADG-A07-F05: bidi and isolate are exposed', async () => {
  const badge = await add({ text: 'Order طلب 66', bidi: 'rtl' });
  expect(badge.bidi).toBe('rtl');
  badge.setAttribute('isolate', 'false');
  await badge.updateComplete;
  expect(badge.isolate).toBe(false);
});

test('BADG-A07-F06: numbering systems change digits but not the value', async () => {
  const badge = await add({
    value: '2024',
    max: '100000',
    format: 'locale',
    'numbering-system': 'arab',
    locale: 'en',
  });
  expect(shown(badge)).toMatch(/[٠-٩]/u);
  expect(badge.value).toBe(2024);
});

test('BADG-A07-F07: messageFormat names the badge by plural form', async () => {
  const badge = await add({ value: '1' });
  badge.messageFormat = {
    type: 'plural',
    argument: 'count',
    variants: { one: '# unread message', other: '# unread messages' },
  };
  await badge.updateComplete;
  expect(badge.accessibleName).toContain('1 unread message');
  badge.value = 5;
  await badge.updateComplete;
  expect(badge.accessibleName).toContain('5 unread messages');
  expect(badge.pluralCategory(1)).toBe('one');
});

test('BADG-A07-F08: switching the language keeps the state', async () => {
  const badge = await add({ value: '7', dismissible: '', locale: 'en' });
  badge.setMessages('es', { badgeNew: 'Nuevo' });
  badge.locale = 'es';
  for (let i = 0; i < 20; i += 1) {
    await Promise.resolve();
    await badge.updateComplete;
  }
  expect(badge.value).toBe(7);
  expect(badge.formatMessage('badgeNew')).toBe('Nuevo');
});

test('BADG-A07-F09: currency and unit are localised', async () => {
  const money = await add({ value: '42', currency: 'EUR', locale: 'de-DE' });
  expect(shown(money)).toContain('€');
  const unit = await add({ value: '42', unit: 'kilometer', locale: 'en' });
  expect(shown(unit)).toContain('km');
});

test('BADG-A07-F10: sortLabels follows the locale and abbreviate shortens', async () => {
  const badge = await add({ locale: 'sv' });
  expect(badge.sortLabels(['ä', 'z', '', 'a'])).toEqual(['a', 'z', 'ä', '']);
  badge.collator = { numeric: true };
  expect(badge.sortLabels(['item 10', 'item 2'])).toEqual([
    'item 2',
    'item 10',
  ]);
  const short = await add({
    text: 'Zebra Crew Alpha Team',
    abbreviate: '',
    'max-chars': '6',
  });
  expect(shown(short).length).toBeLessThanOrEqual(6);
});

test('BADG-A07-F11: pseudo-locale lengthens text and is not spoken', async () => {
  const plain = await add({ text: 'Notifications' });
  const pseudo = await add({
    text: 'Notifications',
    'pseudo-locale': 'expand',
  });
  expect(shown(pseudo).length).toBeGreaterThan(shown(plain).length);
  expect(pseudo.accessibleName).toBe(plain.accessibleName);
});

test('BADG-A07-F12: writing mode and line height apply', async () => {
  const badge = await add({
    text: '日本語',
    'writing-mode': 'vertical-rl',
    'line-height': '2',
  });
  expect(badge.writingMode).toBe('vertical-rl');
  expect(badge.lineHeight).toBe(2);
  badge.setAttribute('writing-mode', 'bogus');
  await badge.updateComplete;
  expect(badge.shadowRoot?.querySelector('[part="base"]')).not.toBeNull();
});
