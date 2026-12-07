import { afterEach, expect, test } from 'vitest';
import { WarCountdown } from './war-countdown.js';
import * as t from './countdown-theme.js';

afterEach(() => document.body.replaceChildren());
async function add(props: Record<string, unknown> = {}): Promise<WarCountdown> {
  const el = new WarCountdown();
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

test('COUN-A06-F01 tokens are public custom properties', () => {
  expect(
    t.COUNTDOWN_TOKENS.every((n) => n.startsWith('--war-countdown-')),
  ).toBe(true);
});
test('COUN-A06-F02 auto follows the system, explicit wins', () => {
  expect(t.resolveTheme('auto', true)).toBe('dark');
  expect(t.resolveTheme(undefined, false)).toBe('light');
  expect(t.resolveTheme('light', true)).toBe('light');
});
test('COUN-A06-F03 contrast ratios and the enhanced level', () => {
  const dark: t.RGB = [0, 0, 0];
  const light: t.RGB = [255, 255, 255];
  expect(t.contrastRatio(dark, light)).toBeCloseTo(21, 0);
  expect(t.meetsContrast(dark, light, 'AAA')).toBe(true);
  expect(t.meetsContrast([120, 120, 120], light, 'AAA')).toBe(false);
});
test('COUN-A06-F04 density and size are independent and keep targets', () => {
  expect(t.scaleFor('compact', 'lg').gap).not.toBe(
    t.scaleFor('spacious', 'lg').gap,
  );
  expect(t.scaleFor('compact', 'sm').fontSize).toBe(
    t.scaleFor('spacious', 'sm').fontSize,
  );
  expect(t.scaleFor().minTarget).toBeGreaterThanOrEqual(24);
});
test('COUN-A06-F05 every rendered part is a documented part name', async () => {
  const el = await add({ duration: '90s', progress: 'bar', showPercent: true });
  const names = [...el.shadowRoot!.querySelectorAll('[part]')].flatMap((n) =>
    n.getAttribute('part')!.split(' '),
  );
  expect(names.length).toBeGreaterThan(0);
  for (const n of names) expect(t.COUNTDOWN_PARTS).toContain(n);
});
test('COUN-A06-F06 state attributes are reflected at once', async () => {
  const el = await add({ duration: '90s' });
  expect(t.stateAttributes(el)['data-state']).toBe('idle');
  el.start();
  await el.updateComplete;
  expect(t.stateAttributes(el)['data-state']).toBe('running');
});
test('COUN-A06-F07 brand theme is plain tokens with a contrast check', () => {
  const b = t.brandTheme(250);
  expect(b.accessible).toBe(true);
  expect(
    Object.keys(b.tokens).every((k) => k.startsWith('--war-countdown-')),
  ).toBe(true);
});
test('COUN-A06-F08 palettes: sizes, safe variant and custom counts', () => {
  expect(t.palette('categorical', 5)).toHaveLength(5);
  expect(new Set(t.palette('colour-blind-safe', 6)).size).toBe(6);
  expect(t.palette('sequential', 99)).toHaveLength(12);
});
test('COUN-A06-F09 tabular figures are a token', () => {
  expect(t.typographyTokens()['font-variant-numeric']).toBe('tabular-nums');
  expect(t.typographyTokens(false)['font-variant-numeric']).toBe('normal');
});
test('COUN-A06-F10 slots are published and defaults remain', async () => {
  expect(t.COUNTDOWN_SLOTS).toContain('action');
  const el = await add({ duration: '90s' });
  expect(el.shadowRoot!.querySelector('[part="value"]')).not.toBeNull();
});
test('COUN-A06-F11 the nearest theme wins, across shadow roots', () => {
  const outer = document.createElement('div');
  outer.dataset.warTheme = 'dark';
  const inner = document.createElement('div');
  inner.dataset.warTheme = 'light';
  const el = document.createElement('span');
  inner.append(el);
  outer.append(inner);
  expect(t.nearestTheme(el)).toBe('light');
  inner.removeAttribute('data-war-theme');
  expect(t.nearestTheme(el)).toBe('dark');
  expect(t.nearestTheme(document.createElement('i'))).toBe('auto');
});
test('COUN-A06-F12 exported tokens are a stylesheet, not inline styles', () => {
  const css = t.exportTokens(
    { '--war-countdown-gap': '1rem' },
    'war-countdown',
  );
  expect(css).toContain('--war-countdown-gap: 1rem;');
  expect(t.adoptTokens(document, css)).toBe(true);
});
