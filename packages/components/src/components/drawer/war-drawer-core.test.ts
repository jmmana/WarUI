import { afterEach, expect, it, vi } from 'vitest';
import { WarDrawer } from './war-drawer.js';

const loads = () =>
  Object.fromEntries(
    Object.entries(WarDrawer.features).map(([name, feature]) => [
      name,
      vi.spyOn(feature, 'load'),
    ]),
  );

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

it('renders and opens the core with no feature loaded', async () => {
  const spies = loads();
  const drawer = new WarDrawer();
  drawer.heading = 'Filters';
  drawer.textContent = 'Body content';
  document.body.append(drawer);
  await drawer.updateComplete;
  await drawer.show();
  await drawer.updateComplete;
  const root = drawer.shadowRoot!;
  expect(drawer.open).toBe(true);
  expect(root.querySelector('[part="heading"]')?.textContent).toBe('Filters');
  expect(root.querySelector('[part="close-button"]')).not.toBeNull();
  expect(root.querySelector('[part="handle"]')).toBeNull();
  await drawer.hide();
  await drawer.updateComplete;
  expect(drawer.open).toBe(false);
  for (const spy of Object.values(spies)) expect(spy).not.toHaveBeenCalled();
});

it('loads only the feature whose property is set', async () => {
  const spies = loads();
  const drawer = new WarDrawer();
  drawer.heading = 'Resizable';
  drawer.resizable = true;
  document.body.append(drawer);
  await drawer.updateComplete;
  expect(drawer.shadowRoot!.querySelector('[part="handle"]')).not.toBeNull();
  expect(spies['resize']).toHaveBeenCalledOnce();
  for (const [name, spy] of Object.entries(spies))
    if (name !== 'resize') expect(spy).not.toHaveBeenCalled();
});
