import { afterEach, expect, test, vi } from 'vitest';
import { WarContextMenu } from './war-context-menu.js';
import type { WarContextMenuItem } from './context-menu-types.js';

const activation = WarContextMenu.features.activation;
const real = activation.load;

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

const fail = () =>
  vi.spyOn(activation, 'load').mockImplementation(() => Promise.reject(new Error('offline')));

function delay(): () => void {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  vi.spyOn(activation, 'load').mockImplementation(() => gate.then(real));
  return release;
}

function make(items: WarContextMenuItem[]) {
  const menu = document.createElement('war-context-menu') as WarContextMenu;
  menu.items = items;
  document.body.append(menu);
  const seen: string[] = [];
  for (const name of ['war-before-select', 'war-select', 'war-action-error'])
    menu.addEventListener(name, () => seen.push(name.slice(4)));
  return { menu, seen };
}

// The failed loads run first: a module that loaded once stays loaded.
test('a plain item is chosen when the activation code cannot load', async () => {
  fail();
  const { menu, seen } = make([{ id: 'copy', label: 'Copy' }]);
  await menu.activateItem('copy');
  expect(seen).toEqual(['before-select', 'select']);
});

test('a cancelled before-select still cancels the choice', async () => {
  fail();
  const { menu, seen } = make([{ id: 'copy', label: 'Copy' }]);
  menu.addEventListener('war-before-select', (event) => event.preventDefault());
  await menu.activateItem('copy');
  expect(seen).toEqual(['before-select']);
});

test('a destructive or action item reports the failed load and does not run', async () => {
  fail();
  const action = vi.fn();
  const { menu, seen } = make([
    { id: 'drop', label: 'Drop', tone: 'danger' },
    { id: 'move', label: 'Move', action },
  ]);
  menu.confirmDestructive = true;
  await menu.activateItem('drop');
  await menu.activateItem('move');
  expect(action).not.toHaveBeenCalled();
  expect(seen).toEqual(['before-select', 'action-error', 'before-select', 'action-error']);
});

test('a static submenu opens and openAt shows the menu without the code', async () => {
  fail();
  const { menu } = make([{ id: 'more', label: 'More', children: [{ id: 'a', label: 'A' }] }]);
  await expect(menu.openAt(10, 10)).resolves.toBe(true);
  await menu.activateItem('more');
  await menu.updateComplete;
  expect(menu.shadowRoot!.textContent).toContain('A');
  expect((menu as unknown as { path: string[] }).path).toEqual(['more']);
  // Closed while the load still fails: later renders must not load the code.
  await menu.hide();
  menu.remove();
});

test('a lazy submenu reports the failed load', async () => {
  fail();
  const load = vi.fn(() => Promise.resolve([]));
  const { menu, seen } = make([{ id: 'lazy', label: 'Lazy', load }]);
  await menu.activateItem('lazy');
  await vi.waitFor(() => expect(seen).toContain('action-error'));
  expect(load).not.toHaveBeenCalled();
});

test('a delayed load runs the action once, with one before-select', async () => {
  const release = delay();
  const action = vi.fn();
  const { menu, seen } = make([{ id: 'move', label: 'Move', action }]);
  const done = menu.activateItem('move');
  expect(seen).toEqual(['before-select']);
  expect(action).not.toHaveBeenCalled();
  release();
  await done;
  expect(action).toHaveBeenCalledTimes(1);
  expect(seen).toEqual(['before-select', 'select']);
});
