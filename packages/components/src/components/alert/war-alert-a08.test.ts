import { afterEach, expect, test, vi } from 'vitest';
import type { WarAlert } from './war-alert.js';
import './war-alert.js';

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

test('ALER-A08-F01 documents tokens and accepts overrides', async () => {
  const alert = await make();
  const names = alert.inspectTokens().map((token) => token.name);
  for (const name of names) expect(css(alert)).toContain(name);
});

test('ALER-A08-F02 reflects the color scheme', async () => {
  const alert = await make({ colorScheme: 'dark' });
  expect(alert.getAttribute('color-scheme')).toBe('dark');
  expect(css(alert)).toContain('light dark');
});

test('ALER-A08-F03 switches to the high-contrast set', async () => {
  const alert = await make({ highContrast: true });
  expect(alert.hasAttribute('high-contrast')).toBe(true);
  expect(css(alert)).toContain('CanvasText');
});

test('ALER-A08-F04 maps density per instance', async () => {
  const alert = await make({ density: 'spacious' });
  expect(part(alert, 'base')?.dataset.density).toBe('spacious');
});

test('ALER-A08-F05 exposes shadow parts', async () => {
  const alert = await make({ dismissible: true });
  for (const name of ['base', 'icon', 'message', 'content', 'close'])
    expect(part(alert, name)).not.toBeNull();
});

test('ALER-A08-F06 applies per-severity tokens', async () => {
  const alert = await make({
    severity: 'error',
    severityTokens: { error: { background: 'var(--brand-bg)' } },
  });
  expect(alert.style.getPropertyValue('--war-alert-background')).toBe(
    'var(--brand-bg)',
  );
  alert.severity = 'info';
  await alert.updateComplete;
  expect(alert.style.getPropertyValue('--war-alert-background')).toBe('');
});

test('ALER-A08-F07 uses motion tokens', async () => {
  const alert = await make();
  expect(css(alert)).toContain('--war-alert-duration');
  expect(css(alert)).toContain('--war-alert-easing');
});

test('ALER-A08-F08 applies a brand package at once', async () => {
  const alert = await make();
  alert.applyBrandTokens({ radius: '0', padding: '2rem' });
  await alert.updateComplete;
  expect(alert.style.getPropertyValue('--war-alert-padding')).toBe('2rem');
});

test('ALER-A08-F09 maps semantic tokens at runtime', async () => {
  const alert = await make({ tokenMap: { radius: '--brand-radius' } });
  expect(alert.style.getPropertyValue('--war-alert-radius')).toBe(
    'var(--brand-radius)',
  );
  alert.tokenMap = {};
  await alert.updateComplete;
  expect(alert.style.getPropertyValue('--war-alert-radius')).toBe('');
});

test('ALER-A08-F10 swaps themes without replacing the DOM', async () => {
  const alert = await make({ theme: { radius: '1px' } });
  const base = part(alert, 'base');
  alert.theme = { radius: '2px' };
  await alert.updateComplete;
  expect(part(alert, 'base')).toBe(base);
  expect(alert.style.getPropertyValue('--war-alert-radius')).toBe('2px');
});

test('ALER-A08-F11 lists tokens with description and value', async () => {
  const alert = await make();
  alert.applyBrandTokens({ radius: '3px' });
  await alert.updateComplete;
  const radius = alert
    .inspectTokens()
    .find((token) => token.name === '--war-alert-radius');
  expect(radius).toMatchObject({ description: 'Corner radius', value: '3px' });
});

test('ALER-A08-F12 ships print tokens', async () => {
  const alert = await make();
  expect(css(alert)).toContain('@media print');
  expect(css(alert)).toContain('--war-alert-print-background');
});
