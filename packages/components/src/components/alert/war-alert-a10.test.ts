import { afterEach, expect, test, vi } from 'vitest';
import type {
  WarAlert,
  WarAlertAction,
  WarAlertEventMap,
} from './war-alert.js';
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

test('ALER-A10-F01 gives refs the imperative methods', async () => {
  const alert = await make();
  for (const name of ['show', 'hide', 'close', 'toggle'] as const)
    expect(typeof alert[name]).toBe('function');
});

test('ALER-A10-F02 emits events that outputs can bind', async () => {
  const alert = await make();
  const seen = vi.fn();
  document.body.addEventListener('war-open-change', seen, { once: true });
  alert.hide();
  await alert.updateComplete;
  expect(seen).toHaveBeenCalled();
});

test('ALER-A10-F03 reacts to property changes', async () => {
  const alert = await make();
  alert.open = false;
  await alert.updateComplete;
  expect(shown(alert)).toBe(false);
});

test('ALER-A10-F04 accepts parameters as attributes', () => {
  const holder = document.createElement('div');
  holder.innerHTML =
    '<war-alert severity="error" max-visible-actions="2">x</war-alert>';
  document.body.append(holder);
  const alert = holder.querySelector('war-alert')!;
  expect(alert.maxVisibleActions).toBe(2);
  expect(alert.severity).toBe('error');
});

test('ALER-A10-F05 works through the DOM API', async () => {
  const alert = await make();
  alert.setAttribute('heading', 'Plain');
  await alert.updateComplete;
  expect(part(alert, 'title')?.textContent).toBe('Plain');
});

test('ALER-A10-F06 shows native validation messages', async () => {
  const input = document.createElement('input');
  input.id = 'mail';
  input.required = true;
  document.body.append(input);
  const alert = await make({ validationFor: 'mail' });
  input.dispatchEvent(new Event('input'));
  await alert.updateComplete;
  expect(part(alert, 'validation')?.textContent).toBeTruthy();
  input.value = 'ok';
  input.dispatchEvent(new Event('input'));
  await alert.updateComplete;
  expect(part(alert, 'validation')).toBeNull();
});

test('ALER-A10-F07 keeps server content in light DOM', async () => {
  const holder = document.createElement('div');
  holder.innerHTML = '<war-alert ssr-open>Server text</war-alert>';
  document.body.append(holder);
  const alert = holder.querySelector('war-alert')!;
  const node = alert.firstChild;
  await alert.updateComplete;
  expect(alert.firstChild).toBe(node);
  expect(alert.textContent).toBe('Server text');
});

test('ALER-A10-F08 types event payloads', async () => {
  const alert = await make({ primaryAction: act('go') });
  let payload: WarAlertEventMap['war-action']['detail'] | undefined;
  alert.addEventListener('war-action', (event) => {
    payload = (event as unknown as WarAlertEventMap['war-action']).detail;
  });
  byId(alert, 'go').click();
  expect(payload).toEqual({ actionId: 'go' });
});

test('ALER-A10-F09 supports uncontrolled defaultOpen', async () => {
  const alert = await make({ defaultOpen: false });
  expect(alert.open).toBe(false);
  const seen = vi.fn();
  alert.addEventListener('war-open-change', seen);
  alert.show();
  await alert.updateComplete;
  expect(seen).toHaveBeenCalled();
});

test('ALER-A10-F10 wraps a field and follows validity', async () => {
  const field = document.createElement('label');
  field.id = 'field';
  const input = document.createElement('input');
  input.type = 'email';
  field.append(input);
  document.body.append(field);
  const alert = await make({ validationFor: 'field' });
  input.value = 'nope';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await alert.updateComplete;
  expect(part(alert, 'validation')).not.toBeNull();
});

test('ALER-A10-F11 retargets composed events to the host', async () => {
  const alert = await make({ primaryAction: act('go') });
  let target: EventTarget | null = null;
  document.addEventListener(
    'war-action',
    (event) => {
      target = event.target;
    },
    { once: true },
  );
  byId(alert, 'go').click();
  expect(target).toBe(alert);
});

test('ALER-A10-F12 has a side-effect module per component', async () => {
  const module = await import('./exports.js');
  expect(module.WarAlert).toBe(customElements.get('war-alert'));
});
