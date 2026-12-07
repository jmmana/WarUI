import { afterEach, expect, test, vi } from 'vitest';
import { WarSwitch } from './war-switch.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

async function make(props: Partial<WarSwitch> = {}): Promise<WarSwitch> {
  const el = new WarSwitch();
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const wait = (ms = 0) => new Promise((r) => setTimeout(r, ms));

test('persistKey stores and restores, syncs tabs and honors conflictRule', async () => {
  const a = await make({ persistKey: 'k', syncTabs: true });
  a.setChecked(true);
  const b = await make({ persistKey: 'k' });
  expect(b.checked).toBe(true);
  const ignoring = await make({ persistKey: 'k', conflictRule: 'default' });
  expect(ignoring.checked).toBe(false);
  localStorage.setItem('k', JSON.stringify({ c: false, i: false, t: Date.now() }));
  window.dispatchEvent(new StorageEvent('storage', { key: 'k' }));
  expect(a.checked).toBe(false);
});

test('a corrupt stored value falls back to failSafe', async () => {
  localStorage.setItem('bad', '{nope');
  const el = await make({ persistKey: 'bad', failSafe: 'off' });
  let fired = 0;
  el.addEventListener('war-failsafe', () => (fired += 1));
  expect(el.checked).toBe(false);
  expect(fired).toBe(0);
});

test('optimistic changes apply first and roll back when the hook rejects', async () => {
  const el = await make({ optimistic: true, beforeChange: () => Promise.resolve(false) });
  const rolled = vi.fn();
  el.addEventListener('war-rollback', rolled);
  (el.shadowRoot!.querySelector('button') as HTMLButtonElement).click();
  expect(el.checked).toBe(true);
  await wait(5);
  expect(el.checked).toBe(false);
  expect(rolled).toHaveBeenCalledTimes(1);
});

test('offlineQueue records changes and flushQueue emits sync', async () => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  const el = await make({ offlineQueue: true });
  el.setChecked(true);
  el.setChecked(false);
  expect(el.queue).toHaveLength(2);
  let synced = 0;
  el.addEventListener('war-sync', () => (synced += 1));
  expect(el.flushQueue()).toBe(2);
  expect(synced).toBe(2);
  vi.restoreAllMocks();
});

test('export, import, progressive fallback, ssr and print text', async () => {
  const a = await make({ group: 'g', name: 'a' });
  const b = await make({ group: 'g', name: 'b' });
  a.setChecked(true);
  expect(a.exportState()).toEqual({ a: 'on', b: 'off' });
  expect(b.importState({ a: 'off', b: 'on', c: 'on' })).toBe(2);
  expect(a.checked).toBe(false);
  expect(b.checked).toBe(true);
  const host = document.createElement('war-switch');
  host.progressive = true;
  host.innerHTML = '<input type="checkbox" data-fallback name="n" checked>';
  document.body.append(host);
  await host.updateComplete;
  expect(host.checked).toBe(true);
  expect(host.name).toBe('n');
  expect(host.querySelector('input')).toBeNull();
  const ssr = await make({ ssr: true });
  expect(ssr.hasAttribute('data-hydrated')).toBe(true);
  expect(ssr.shadowRoot!.querySelector('[part=print]')?.textContent).toBe('Off');
});

test('lazyParts defers helper text and schedules show a localized time zone', async () => {
  const el = await make({ lazyParts: true, helpText: 'Help', schedule: '2030-01-01T12:00:00Z', timeZone: 'UTC', locale: 'en' });
  expect(el.shadowRoot!.querySelector('[part=help]')).toBeNull();
  el.dispatchEvent(new Event('focus'));
  (el.shadowRoot!.querySelector('button') as HTMLButtonElement).dispatchEvent(new Event('pointerenter'));
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[part=help]')).not.toBeNull();
  expect(el.getScheduleText()).toContain('Jan 1, 2030');
  expect(el.getScheduleText()).toContain('12:00');
});
