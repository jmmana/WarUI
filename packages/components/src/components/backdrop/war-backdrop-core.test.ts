import { afterEach, expect, it, vi } from 'vitest';
import { WarBackdrop } from './war-backdrop.js';

const loads = () =>
  Object.fromEntries(
    Object.entries(WarBackdrop.features).map(([name, feature]) => [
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
  const backdrop = new WarBackdrop();
  backdrop.duration = 0;
  backdrop.textContent = 'Overlay content';
  document.body.append(backdrop);
  await backdrop.updateComplete;
  await backdrop.show();
  await backdrop.updateComplete;
  const root = backdrop.shadowRoot!;
  expect(backdrop.open).toBe(true);
  expect(root.querySelector('[part="dim"]')).not.toBeNull();
  expect(root.querySelector('[part="content"]')).not.toBeNull();
  expect(root.querySelector('[part="status"]')).toBeNull();
  expect(root.querySelector('[part="tour"]')).toBeNull();
  await backdrop.hide();
  await backdrop.updateComplete;
  expect(backdrop.open).toBe(false);
  for (const spy of Object.values(spies)) expect(spy).not.toHaveBeenCalled();
});

it('loads only the feature whose property is set', async () => {
  const spies = loads();
  const backdrop = new WarBackdrop();
  backdrop.duration = 0;
  backdrop.loading = true;
  backdrop.open = true;
  document.body.append(backdrop);
  await backdrop.updateComplete;
  expect(backdrop.shadowRoot!.querySelector('[part="spinner"]')).not.toBeNull();
  expect(spies['status']).toHaveBeenCalledOnce();
  for (const [name, spy] of Object.entries(spies))
    if (name !== 'status') expect(spy).not.toHaveBeenCalled();
});
