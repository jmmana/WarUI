import { afterEach, expect, test, vi } from 'vitest';
import type { WarAlert, WarAlertAction } from './war-alert.js';
import './war-alert.js';
import { orderedActions } from './actions.js';
// Spanish is an explicit import: the alert texts in `es`.
import './locales/es.js';

async function make(
  properties: Partial<WarAlert> = {},
  parent: ParentNode = document.body,
) {
  const alert = document.createElement('war-alert');
  Object.assign(alert, properties);
  alert.textContent = 'Message';
  parent.append(alert);
  await alert.updateComplete;
  return alert;
}
const part = (alert: WarAlert, name: string) =>
  alert.shadowRoot!.querySelector<HTMLElement>(`[part~="${name}"]`);
const act = (id: string, extra: Partial<WarAlertAction> = {}) => ({
  id,
  label: id,
  ...extra,
});

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
  vi.useRealTimers();
});

const css = (alert: WarAlert) =>
  ((alert.constructor as typeof WarAlert).styles as { cssText?: string }[])
    .flat()
    .map((style) => style.cssText ?? '')
    .join('');

test('ALER-A09-F01 follows the host direction', async () => {
  const alert = await make({ dir: 'rtl', dismissible: true });
  expect(alert.getAttribute('dir')).toBe('rtl');
  expect(part(alert, 'close')).not.toBeNull();
});

test('ALER-A09-F02 spaces with logical properties', async () => {
  const alert = await make();
  expect(css(alert)).toContain('padding-inline');
  expect(css(alert)).not.toMatch(/(margin|padding)-(left|right)/);
});

test('ALER-A09-F03 localizes built-in strings by locale', async () => {
  const alert = await make({
    lang: 'es',
    secondaryActions: [act('a'), act('b')],
    maxVisibleActions: 1,
  });
  await vi.waitFor(() =>
    expect(part(alert, 'more')?.textContent?.trim()).toBe('Más acciones'),
  );
});

test('ALER-A09-F04 isolates bidirectional content', async () => {
  const alert = await make();
  expect(css(alert)).toContain('unicode-bidi: isolate');
});

test('ALER-A09-F05 formats numbers and dates by locale', async () => {
  const alert = await make({ lang: 'de', timeZone: 'UTC' });
  expect(alert.formatNumber(1234.5)).toBe('1.234,5');
  expect(alert.formatDate('2026-03-05T10:00:00Z')).toContain('2026');
});

test('ALER-A09-F06 pluralizes with CLDR categories', async () => {
  const alert = await make({
    lang: 'en',
    count: 1,
    countMessages: { one: '# file', other: '# files' },
  });
  expect(part(alert, 'count')?.textContent).toBe('1 file');
  alert.count = 3;
  await alert.updateComplete;
  expect(part(alert, 'count')?.textContent).toBe('3 files');
});

test('ALER-A09-F07 marks directional icons only', async () => {
  const alert = await make({ directionalIcon: true });
  expect(part(alert, 'icon')?.hasAttribute('data-directional')).toBe(true);
  alert.directionalIcon = false;
  await alert.updateComplete;
  expect(part(alert, 'icon')?.hasAttribute('data-directional')).toBe(false);
});

test('ALER-A09-F08 inherits and overrides lang', async () => {
  const alert = await make({ lang: 'fr' });
  expect(alert.formatNumber(1.5)).toBe('1,5');
});

test('ALER-A09-F09 keeps direction per instance', async () => {
  const rtl = await make({ dir: 'rtl' });
  const ltr = await make({ dir: 'ltr' });
  expect([rtl.dir, ltr.dir]).toEqual(['rtl', 'ltr']);
});

test('ALER-A09-F10 honors zones and survives bad ones', async () => {
  const alert = await make({
    lang: 'en-US',
    formatTimestamp: true,
    timeZone: 'Asia/Tokyo',
    timestamp: '2026-03-05T20:00:00Z',
  });
  expect(alert.shadowRoot!.querySelector('time')?.textContent).toContain(
    'Mar 6',
  );
  alert.timeZone = 'Nowhere/None';
  expect(() => alert.formatDate(alert.timestamp)).not.toThrow();
});

test('ALER-A09-F11 defers dismissal during composition', async () => {
  const alert = await make();
  alert.dispatchEvent(new Event('compositionstart'));
  expect(alert.dismiss()).toBe(false);
  expect(alert.open).toBe(true);
  alert.dispatchEvent(new Event('compositionend'));
  expect(alert.open).toBe(false);
});

test('ALER-A09-F12 orders actions by locale or override', () => {
  const source = {
    primaryAction: act('p'),
    secondaryActions: [act('s')],
    undoAction: undefined,
    actionOrder: 'auto' as const,
  };
  expect(orderedActions(source, 'ar')[0]!.id).toBe('s');
  expect(
    orderedActions({ ...source, actionOrder: 'primary-first' }, 'ar')[0]!.id,
  ).toBe('p');
});
