import { afterEach, expect, test, vi } from 'vitest';
import type { WarAlert, WarAlertAction } from './war-alert.js';
import './war-alert.js';
import { orderedActions, splitOverflow } from './actions.js';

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

test('ALER-A04-F01 orders the primary action first', async () => {
  const alert = await make({
    primaryAction: act('retry'),
    secondaryActions: [act('cancel')],
  });
  const ids = [...alert.shadowRoot!.querySelectorAll('[data-id]')].map(
    (element) => (element as HTMLElement).dataset.id,
  );
  expect(ids).toEqual(['retry', 'cancel']);
  expect(byId(alert, 'retry').dataset.kind).toBe('primary');
});

test('ALER-A04-F02 reports the action id by event and callback', async () => {
  const actionCallback = vi.fn();
  const alert = await make({ primaryAction: act('go'), actionCallback });
  const seen = vi.fn();
  alert.addEventListener('war-action', (event) => {
    seen(
      (event as unknown as CustomEvent<{ actionId: string }>).detail.actionId,
    );
  });
  byId(alert, 'go').click();
  expect(seen).toHaveBeenCalledWith('go');
  expect(actionCallback).toHaveBeenCalledWith('go');
});

test('ALER-A04-F03 renders link actions as anchors', async () => {
  const alert = await make({
    secondaryActions: [act('docs', { href: '#docs' })],
  });
  expect(byId(alert, 'docs').localName).toBe('a');
});

test('ALER-A04-F04 confirms destructive actions', async () => {
  const actionCallback = vi.fn();
  const alert = await make({
    primaryAction: act('delete', { destructive: true }),
    confirmDestructive: true,
    actionCallback,
  });
  byId(alert, 'delete').click();
  await alert.updateComplete;
  expect(actionCallback).not.toHaveBeenCalled();
  byId(alert, 'cancel').click();
  await alert.updateComplete;
  expect(part(alert, 'confirm')).toBeNull();
  byId(alert, 'delete').click();
  await alert.updateComplete;
  byId(alert, 'confirm').click();
  expect(actionCallback).toHaveBeenCalledWith('delete');
});

test('ALER-A04-F05 submits embedded controls with values', async () => {
  const alert = await make({
    formControls: [{ name: 'mail', label: 'Mail', value: 'a@b.co' }],
  });
  const seen = vi.fn();
  alert.addEventListener('war-form-submit', (event) => {
    seen((event as CustomEvent<{ values: object }>).detail.values);
  });
  part(alert, 'form')!.dispatchEvent(new Event('submit', { cancelable: true }));
  expect(seen).toHaveBeenCalledWith({ mail: 'a@b.co' });
});

test('ALER-A04-F06 disables loading and disabled actions', async () => {
  const alert = await make({
    primaryAction: act('save'),
    secondaryActions: [act('skip')],
    actionLoading: ['save'],
    actionDisabled: ['skip'],
  });
  expect(byId(alert, 'save').disabled).toBe(true);
  expect(part(alert, 'spinner')).not.toBeNull();
  expect(byId(alert, 'skip').disabled).toBe(true);
});

test('ALER-A04-F07 runs shortcuts from inside the alert only', async () => {
  const actionCallback = vi.fn();
  const alert = await make({
    primaryAction: act('retry', { shortcut: 'r' }),
    actionCallback,
  });
  document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'r' }));
  expect(actionCallback).not.toHaveBeenCalled();
  byId(alert, 'retry').dispatchEvent(
    new KeyboardEvent('keydown', { key: 'r', bubbles: true, composed: true }),
  );
  expect(actionCallback).toHaveBeenCalledWith('retry');
});

test('ALER-A04-F08 overflows extra actions but never the primary', async () => {
  const list = orderedActions(
    {
      primaryAction: act('p'),
      secondaryActions: [act('a'), act('b')],
      undoAction: undefined,
      actionOrder: 'primary-last',
    },
    'en',
  );
  const [visible, hidden] = splitOverflow(list, 2);
  expect(visible.map((a) => a.id)).toEqual(['a', 'p']);
  expect(hidden.map((a) => a.id)).toEqual(['b']);
  const alert = await make({
    secondaryActions: [act('a'), act('b')],
    maxVisibleActions: 1,
  });
  part(alert, 'more')!.click();
  await alert.updateComplete;
  expect(byId(alert, 'b')).not.toBeNull();
});

test('ALER-A04-F09 expires undo after its deadline', async () => {
  vi.useFakeTimers();
  const undoCallback = vi.fn();
  const alert = await make({
    undoAction: act('undo', { expiresIn: 100 }),
    undoCallback,
  });
  byId(alert, 'undo').click();
  expect(undoCallback).toHaveBeenCalledWith('undo');
  vi.advanceTimersByTime(101);
  await alert.updateComplete;
  expect(byId(alert, 'undo').disabled).toBe(true);
});

test('ALER-A04-F10 names action groups', async () => {
  const alert = await make({
    secondaryActions: [
      act('a', { group: 'File' }),
      act('b', { group: 'Share' }),
    ],
  });
  const groups = alert.shadowRoot!.querySelectorAll('[role="group"]');
  expect(groups).toHaveLength(2);
  expect(groups[1]!.getAttribute('aria-label')).toBe('Share');
});

test('ALER-A04-F11 disables every action while busy', async () => {
  const alert = await make({
    primaryAction: act('a'),
    secondaryActions: [act('b')],
    busy: true,
  });
  expect(byId(alert, 'a').disabled).toBe(true);
  expect(byId(alert, 'b').disabled).toBe(true);
});

test('ALER-A04-F12 updates content after an action', async () => {
  const alert = await make({
    updateOnAction: true,
    dismissible: true,
    primaryAction: act('save', {
      result: { severity: 'success', heading: 'Saved' },
    }),
  });
  byId(alert, 'save').click();
  await alert.updateComplete;
  expect(alert.effectiveSeverity).toBe('success');
  expect(part(alert, 'title')?.textContent).toBe('Saved');
  expect(alert.dismiss()).toBe(true);
});
