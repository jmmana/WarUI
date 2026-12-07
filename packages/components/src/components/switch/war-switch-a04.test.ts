import { afterEach, expect, test } from 'vitest';
import { WarSwitch } from './war-switch.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

async function make(count: number, props: Partial<WarSwitch>[] = []): Promise<WarSwitch[]> {
  const list: WarSwitch[] = [];
  for (let i = 0; i < count; i += 1) {
    const el = new WarSwitch();
    el.group = 'g';
    el.name = `s${i}`;
    el.textContent = `Setting ${i}`;
    Object.assign(el, props[i] ?? {});
    document.body.append(el);
    list.push(el);
  }
  await Promise.all(list.map((el) => el.updateComplete));
  return list;
}

test('master follows and drives its children', async () => {
  const [master, a, b] = await make(3, [{ master: true }]);
  a!.setChecked(true);
  expect(master!.indeterminate).toBe(true);
  b!.setChecked(true);
  expect(master!.checked).toBe(true);
  expect(master!.indeterminate).toBe(false);
  master!.setChecked(false);
  expect(a!.checked).toBe(false);
  expect(b!.checked).toBe(false);
});

test('exclusive switches keep one on', async () => {
  const [a, b] = await make(2, [{ exclusive: true }, { exclusive: true }]);
  a!.setChecked(true);
  b!.setChecked(true);
  expect(a!.checked).toBe(false);
  expect(b!.checked).toBe(true);
});

test('selectAll, clearAll, apply and presets skip locked switches', async () => {
  const [a, b, c] = await make(3, [{}, { locked: true }, { presets: { all: { s0: true, s2: true } } }]);
  a!.selectAll();
  expect(a!.checked).toBe(true);
  expect(b!.checked).toBe(false);
  a!.clearAll();
  expect(a!.checked).toBe(false);
  expect(c!.applyPreset('all')).toBe(true);
  expect(a!.checked && c!.checked && !b!.checked).toBe(true);
  expect(c!.applyPreset('none')).toBe(false);
});

test('dependsOn disables until the dependency is on', async () => {
  const [a, b] = await make(2, [{ id: 'parent' }, { dependsOn: 'parent' }]);
  expect(b!.effectivelyDisabled).toBe(true);
  a!.setChecked(true);
  expect(b!.effectivelyDisabled).toBe(false);
  b!.setChecked(true);
  a!.setChecked(false);
  expect(b!.checked).toBe(false);
});

test('filter, modified indicator, autosave and autoOff', async () => {
  const [a, b] = await make(2, [{ showModified: true, autosave: 'k' }, { autoOff: 20 }]);
  a!.filter = 'Setting 1';
  await a!.updateComplete;
  expect(a!.hasAttribute('data-filtered-out')).toBe(true);
  expect(b!.hasAttribute('data-filtered-out')).toBe(false);
  a!.setChecked(true);
  await a!.updateComplete;
  expect(a!.shadowRoot!.querySelector('[part=modified]')).not.toBeNull();
  expect(localStorage.getItem('k')).toBe('true');
  b!.setChecked(true);
  await new Promise((r) => setTimeout(r, 40));
  expect(b!.checked).toBe(false);
});

test('legend renders visibly and names the group', async () => {
  const [a] = await make(1, [{ legend: 'Notifications' }]);
  expect(a!.shadowRoot!.querySelector('[part=legend]')?.textContent).toBe('Notifications');
  expect(a!.shadowRoot!.querySelector('#group')?.textContent).toContain('Notifications');
  expect(a!.shadowRoot!.querySelector('[part=base]')?.getAttribute('aria-describedby')).toContain('group');
});
