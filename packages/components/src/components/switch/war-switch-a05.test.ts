import { afterEach, expect, test } from 'vitest';
import { WarSwitch } from './war-switch.js';

afterEach(() => document.body.replaceChildren());

async function make(props: Partial<WarSwitch> = {}): Promise<WarSwitch> {
  const el = new WarSwitch();
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

test('patterns map the on and off values', async () => {
  const flag = await make({ pattern: 'flags' });
  flag.setChecked(true);
  expect(flag.getState().value).toBe('enabled');
  const theme = await make({ pattern: 'theme' });
  expect(theme.triState).toBe(true);
  expect(theme.unsetValue).toBe('system');
  expect(theme.onValue).toBe('dark');
});

test('history, undo and local stats are recorded', async () => {
  const el = await make({ trackHistory: true });
  const seen: unknown[] = [];
  el.addEventListener('war-interaction', (e) => seen.push((e as unknown as CustomEvent<{ cause: string }>).detail.cause));
  el.setChecked(true);
  el.setChecked(false);
  expect(el.history).toHaveLength(2);
  expect(el.undo()).toBe(true);
  expect(el.checked).toBe(true);
  expect(el.getStats().programmatic).toBeGreaterThanOrEqual(2);
  expect(seen.length).toBeGreaterThanOrEqual(2);
  expect(el.undo()).toBe(true);
  expect(el.undo()).toBe(false);
});

test('conflict policy decides between server and local values', async () => {
  const server = await make();
  server.setChecked(true);
  expect(server.applyRemote(false)).toBe('applied');
  expect(server.checked).toBe(false);
  const local = await make({ conflict: 'local' });
  local.setChecked(true);
  expect(local.applyRemote(false)).toBe('kept');
  const ask = await make({ conflict: 'ask' });
  ask.setChecked(true);
  expect(ask.applyRemote(false)).toBe('pending');
  expect(ask.hasAttribute('data-conflict')).toBe(true);
  ask.resolveConflict(true);
  expect(ask.checked).toBe(false);
});

test('bulkToggle, getState and testing mode', async () => {
  const list = await Promise.all([1, 2, 3].map((i) => make({ group: 'g', name: `n${i}`, variant: 'cell', testing: true })));
  list[0]!.bulkToggle(true);
  expect(list.every((m) => m.checked)).toBe(true);
  list[0]!.bulkToggle();
  expect(list.every((m) => !m.checked)).toBe(true);
  await list[0]!.updateComplete;
  expect(list[0]!.getAttribute('data-testid')).toBe('n1');
  expect(list[0]!.getState().valid).toBe(true);
});

test('submitAs sends boolean or on/off text to the form', async () => {
  const sent: (string | null)[] = [];
  const el = new WarSwitch();
  Object.defineProperty(el, 'internals', {
    value: { setFormValue: (v: string | null) => sent.push(v), setValidity: () => {}, states: new Set<string>() },
  });
  el.submitAs = 'onoff';
  document.body.append(el);
  await el.updateComplete;
  el.setChecked(true);
  await el.updateComplete;
  expect(sent.at(-1)).toBe('on');
  el.submitAs = 'boolean';
  await el.updateComplete;
  expect(sent.at(-1)).toBe('true');
});
