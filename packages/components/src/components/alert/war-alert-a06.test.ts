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
const shown = (alert: WarAlert) => part(alert, 'content') !== null;

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
  vi.useRealTimers();
});

test('ALER-A06-F01 follows the when condition', async () => {
  const alert = await make({ when: false });
  expect(shown(alert)).toBe(false);
  alert.when = true;
  await alert.updateComplete;
  expect(shown(alert)).toBe(true);
});

test('ALER-A06-F02 re-renders data driven content', async () => {
  const alert = await make({ heading: 'One' });
  alert.heading = 'Two';
  alert.severity = 'error';
  await alert.updateComplete;
  expect(part(alert, 'title')?.textContent).toBe('Two');
  expect(part(alert, 'base')?.dataset.severity).toBe('error');
});

test('ALER-A06-F03 stores and clears suppression', async () => {
  const alert = await make({ suppressible: true, suppressionKey: 'tip' });
  alert.suppress();
  await alert.updateComplete;
  expect(alert.isSuppressed()).toBe(true);
  expect(shown(alert)).toBe(false);
  alert.clearSuppression();
  await alert.updateComplete;
  expect(shown(alert)).toBe(true);
});

test('ALER-A06-F04 honors the visibility window with a clock', async () => {
  const alert = await make({
    visibleFrom: '2030-01-01T00:00:00Z',
    now: () => Date.parse('2029-01-01T00:00:00Z'),
  });
  expect(shown(alert)).toBe(false);
  alert.now = () => Date.parse('2030-02-01T00:00:00Z');
  await alert.updateComplete;
  expect(shown(alert)).toBe(true);
});

test('ALER-A06-F05 limits the number of shows', async () => {
  const first = await make({ maxShows: 1, suppressionKey: 'n' });
  expect(first.showCount).toBe(1);
  const second = await make({ maxShows: 1, suppressionKey: 'n' });
  expect(shown(second)).toBe(false);
  second.resetShowCount();
  await second.updateComplete;
  expect(shown(second)).toBe(true);
});

test('ALER-A06-F06 escalates severity after a delay', async () => {
  vi.useFakeTimers();
  const alert = await make({ escalateAfter: 50, escalatedSeverity: 'error' });
  const seen = vi.fn();
  alert.addEventListener('war-escalate', seen);
  vi.advanceTimersByTime(51);
  await alert.updateComplete;
  expect(alert.effectiveSeverity).toBe('error');
  expect(seen).toHaveBeenCalled();
});

test('ALER-A06-F07 follows a store and unsubscribes', async () => {
  let state = { visible: true, heading: 'A' };
  let listener = () => {};
  const off = vi.fn();
  const alert = await make({
    store: {
      getState: () => state,
      subscribe: (next) => {
        listener = next;
        return off;
      },
    },
    select: (value) => value as typeof state,
  });
  state = { visible: true, heading: 'B' };
  listener();
  await alert.updateComplete;
  expect(part(alert, 'title')?.textContent).toBe('B');
  alert.remove();
  expect(off).toHaveBeenCalled();
});

test('ALER-A06-F08 shows only the most severe of a group', async () => {
  const info = await make({ group: 'g', groupPolicy: 'highest-severity' });
  const error = await make({
    group: 'g',
    groupPolicy: 'highest-severity',
    severity: 'error',
  });
  await info.updateComplete;
  expect(shown(info)).toBe(false);
  expect(shown(error)).toBe(true);
});

test('ALER-A06-F09 defers until interaction', async () => {
  const alert = await make({ deferUntil: 'interaction' });
  expect(shown(alert)).toBe(false);
  window.dispatchEvent(new Event('pointerdown'));
  await alert.updateComplete;
  expect(shown(alert)).toBe(true);
});

test('ALER-A06-F10 replaces content in place', async () => {
  const alert = await make({ morph: false });
  alert.replace({ severity: 'success', message: 'Done' });
  await alert.updateComplete;
  expect(alert.textContent).toBe('Done');
  expect(document.querySelectorAll('war-alert')).toHaveLength(1);
});

test('ALER-A06-F11 broadcasts dismissal to peers', async () => {
  const first = await make({ syncAcrossTabs: true, broadcastKey: 'k' });
  const second = await make({ syncAcrossTabs: true, broadcastKey: 'k' });
  first.dismiss();
  await vi.waitFor(() => expect(second.open).toBe(false));
});

test('ALER-A06-F12 evaluates flags and falls back', async () => {
  const alert = await make({
    featureFlag: 'f',
    flagProvider: () => Promise.resolve(true),
  });
  await vi.waitFor(() => expect(shown(alert)).toBe(true));
  const broken = await make({
    featureFlag: 'f',
    flagProvider: () => {
      throw new Error('down');
    },
  });
  await broken.updateComplete;
  expect(shown(broken)).toBe(false);
});
