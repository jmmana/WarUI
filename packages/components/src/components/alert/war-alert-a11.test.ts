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
const shown = (alert: WarAlert) => part(alert, 'content') !== null;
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

test('ALER-A11-F01 renders no content while closed', async () => {
  const alert = await make({ open: false });
  expect(shown(alert)).toBe(false);
});

test('ALER-A11-F02 interrupts a closing animation', async () => {
  vi.useFakeTimers();
  const alert = await make({ transitionDuration: 100 });
  alert.dismiss();
  alert.remove();
  vi.runAllTimers();
  expect(vi.getTimerCount()).toBe(0);
});

test('ALER-A11-F03 clears timers on disconnect', async () => {
  vi.useFakeTimers();
  const alert = await make({
    autoClose: true,
    escalateAfter: 500,
    escalatedSeverity: 'error',
    undoAction: act('u', { expiresIn: 500 }),
  });
  alert.remove();
  expect(vi.getTimerCount()).toBe(0);
});

test('ALER-A11-F04 observes size and stops when closed', async () => {
  const disconnect = vi.fn();
  const observe = vi.fn();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = observe;
      disconnect = disconnect;
    },
  );
  const alert = await make({ observeSize: true });
  expect(observe).toHaveBeenCalledWith(alert);
  alert.open = false;
  await alert.updateComplete;
  expect(disconnect).toHaveBeenCalled();
  vi.unstubAllGlobals();
});

test('ALER-A11-F05 realizes lazy content on open', async () => {
  const alert = await make({ lazyContent: true, open: false });
  expect(alert.shadowRoot!.querySelector('[part="body"] slot')).toBeNull();
  alert.show();
  await alert.updateComplete;
  expect(alert.shadowRoot!.querySelector('[part="body"] slot')).not.toBeNull();
});

test('ALER-A11-F06 can strip test ids', async () => {
  const alert = await make({ testId: 'x', stripTestIds: true });
  expect(part(alert, 'base')?.hasAttribute('data-testid')).toBe(false);
});

test('ALER-A11-F07 shows a fallback and reports errors', async () => {
  const contentErrorCallback = vi.fn();
  const alert = await make({ fallback: 'Unavailable', contentErrorCallback });
  const image = document.createElement('img');
  alert.append(image);
  image.dispatchEvent(new Event('error'));
  await alert.updateComplete;
  expect(part(alert, 'fallback')?.textContent).toBe('Unavailable');
  expect(contentErrorCallback).toHaveBeenCalled();
});

test('ALER-A11-F08 windows long message lists', async () => {
  const messages = Array.from({ length: 500 }, (_, i) => `m${i}`);
  const alert = await make({ messages, virtualizeMessages: true });
  const items = alert.shadowRoot!.querySelectorAll('li');
  expect(items.length).toBeLessThan(30);
  expect(items[0]!.getAttribute('aria-setsize')).toBe('500');
});

test('ALER-A11-F09 reports metrics only when asked', async () => {
  const onMetrics = vi.fn();
  await make({ onMetrics });
  expect(onMetrics).toHaveBeenCalledWith(
    expect.objectContaining({ name: 'render' }),
  );
});

test('ALER-A11-F10 queues opens beyond the limit', async () => {
  vi.useFakeTimers();
  const options = { maxConcurrentOpen: 1, transitionDuration: 50 };
  const first = await make(options);
  const second = await make(options);
  expect(shown(first)).toBe(true);
  expect(shown(second)).toBe(false);
  await vi.advanceTimersByTimeAsync(60);
  await second.updateComplete;
  expect(shown(second)).toBe(true);
});

test('ALER-A11-F11 freezes motion and progress in test mode', async () => {
  const alert = await make({
    testMode: true,
    transitionDuration: 500,
    autoClose: true,
    showProgress: true,
  });
  expect(part(alert, 'progress')?.getAttribute('aria-valuenow')).toBe('5000');
  alert.dismiss();
  expect(alert.open).toBe(false);
});

test('ALER-A11-F12 degrades without platform APIs', async () => {
  vi.stubGlobal('ResizeObserver', undefined);
  vi.stubGlobal('BroadcastChannel', undefined);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const alert = await make({ observeSize: true, syncAcrossTabs: true });
  expect(alert.dismiss()).toBe(true);
  expect(warn).toHaveBeenCalledTimes(1);
  vi.unstubAllGlobals();
});
