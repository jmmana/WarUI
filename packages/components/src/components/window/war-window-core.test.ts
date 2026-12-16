import { afterEach, expect, it, vi } from 'vitest';
import { WarWindow } from './war-window.js';

const loads = () =>
  Object.fromEntries(
    Object.entries(WarWindow.features).map(([name, feature]) => [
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
  const win = new WarWindow();
  win.heading = 'Inspector';
  win.textContent = 'Window content';
  document.body.append(win);
  await win.updateComplete;
  await win.show();
  await win.updateComplete;
  const root = win.shadowRoot!;
  expect(win.open).toBe(true);
  expect(root.querySelector('[part="heading"]')?.textContent?.trim()).toBe(
    'Inspector',
  );
  expect(root.querySelector('[part="body"]')).not.toBeNull();
  expect(root.querySelector('[part="busy"]')).toBeNull();
  await win.close();
  await win.updateComplete;
  expect(win.open).toBe(false);
  for (const spy of Object.values(spies)) expect(spy).not.toHaveBeenCalled();
});

it('loads only the feature whose property is set', async () => {
  const spies = loads();
  const win = new WarWindow();
  win.heading = 'Busy';
  win.busy = true;
  win.open = true;
  document.body.append(win);
  await win.updateComplete;
  expect(win.shadowRoot!.querySelector('[part="busy"]')).not.toBeNull();
  expect(spies['status']).toHaveBeenCalledOnce();
  for (const [name, spy] of Object.entries(spies))
    if (name !== 'status') expect(spy).not.toHaveBeenCalled();
});
