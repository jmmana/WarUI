import { afterEach, expect, test, vi } from 'vitest';
import type { WarAlert, WarAlertAction } from './war-alert.js';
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
const byId = (alert: WarAlert, id: string) =>
  alert.shadowRoot!.querySelector<HTMLButtonElement>(`[data-id="${id}"]`)!;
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

test('ALER-A07-F01 picks the role from severity and politeness', async () => {
  const alert = await make({ severity: 'error' });
  expect(part(alert, 'message')?.getAttribute('role')).toBe('alert');
  alert.politeness = 'polite';
  await alert.updateComplete;
  expect(part(alert, 'message')?.getAttribute('aria-live')).toBe('polite');
});

test('ALER-A07-F02 closes with Escape when enabled', async () => {
  const alert = await make({ closeOnEscape: true, closable: true });
  part(alert, 'close')!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      composed: true,
    }),
  );
  expect(alert.open).toBe(false);
});

test('ALER-A07-F03 moves focus in and restores it', async () => {
  const outside = document.createElement('button');
  document.body.append(outside);
  outside.focus();
  const alert = await make({
    autoFocus: true,
    initialFocus: 'go',
    primaryAction: act('go'),
  });
  await vi.waitFor(() =>
    expect(alert.shadowRoot!.activeElement).toBe(byId(alert, 'go')),
  );
  alert.dismiss();
  expect(document.activeElement).toBe(outside);
});

test('ALER-A07-F04 prefers an explicit accessible name', async () => {
  const alert = await make({ heading: 'T', description: 'D' });
  expect(alert.getAccessibilitySnapshot().name).toBe('T');
  alert.setAttribute('aria-label', 'Label');
  expect(alert.getAccessibilitySnapshot().name).toBe('Label');
});

test('ALER-A07-F05 ships forced-colors rules', async () => {
  const alert = await make();
  const sheet = css(alert);
  expect(sheet).toContain('forced-colors: active');
  expect(part(alert, 'icon')).not.toBeNull();
});

test('ALER-A07-F06 reflects reduced-motion opt out', async () => {
  const alert = await make({ respectReducedMotion: false });
  expect(alert.getAttribute('respect-reduced-motion')).toBe('false');
  const sheet = css(alert);
  expect(sheet).toContain('prefers-reduced-motion');
});

test('ALER-A07-F07 adds screen-reader status text', async () => {
  const alert = await make({ statusText: 'Step 2 of 3' });
  expect(
    alert.shadowRoot!.querySelector('[part="text"] .sr-only')?.textContent,
  ).toContain('Step 2 of 3');
});

test('ALER-A07-F08 skips disabled actions in tab order', async () => {
  const alert = await make({
    primaryAction: act('a'),
    secondaryActions: [act('b', { disabled: true }), act('c')],
  });
  expect(alert.getAccessibilitySnapshot().focusable).toEqual(['a', 'c']);
});

test('ALER-A07-F09 reannounces on demand', async () => {
  const alert = await make({ heading: 'Hi' });
  alert.reannounce();
  await vi.waitFor(() =>
    expect(
      alert.shadowRoot!.querySelector('[data-announce]')?.textContent,
    ).toContain('Hi'),
  );
});

test('ALER-A07-F10 exposes progressbar semantics', async () => {
  const alert = await make({
    autoClose: true,
    duration: 5000,
    showProgress: true,
  });
  const bar = part(alert, 'progress')!;
  expect(bar.getAttribute('role')).toBe('progressbar');
  expect(bar.getAttribute('aria-valuetext')).toContain('5');
  alert.showProgress = false;
  await alert.updateComplete;
  expect(part(alert, 'progress')).toBeNull();
});

test('ALER-A07-F11 enforces a minimum touch target', async () => {
  const alert = await make({ minTouchTarget: 44, compact: true });
  expect(alert.style.getPropertyValue('--war-alert-touch-target')).toBe('44px');
});

test('ALER-A07-F12 provides test ids and a serializable snapshot', async () => {
  const alert = await make({ testId: 'x', primaryAction: act('go') });
  expect(part(alert, 'base')?.dataset.testid).toBe('x-base');
  expect(byId(alert, 'go').dataset.testid).toBe('x-action-go');
  expect(() => JSON.stringify(alert.getAccessibilitySnapshot())).not.toThrow();
});
