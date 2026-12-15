import { afterEach, expect, it, vi } from 'vitest';
import { WarModal } from './war-modal.js';

const loads = () =>
  Object.fromEntries(
    Object.entries(WarModal.features).map(([name, feature]) => [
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
  const modal = new WarModal();
  modal.heading = 'Confirm';
  modal.subtitle = 'Check the details';
  modal.textContent = 'Body text';
  document.body.append(modal);
  await modal.updateComplete;
  modal.show();
  await modal.updateComplete;
  const root = modal.shadowRoot!;
  const dialog = root.querySelector('dialog')!;
  expect(modal.open).toBe(true);
  expect(dialog.getAttribute('aria-labelledby')).toBe('title');
  expect(root.querySelector('[part="title"]')?.textContent).toBe('Confirm');
  expect(root.querySelector('[part="subtitle"]')?.textContent).toBe(
    'Check the details',
  );
  expect(root.querySelector('[part="close"]')).not.toBeNull();
  modal.close();
  await modal.updateComplete;
  expect(modal.open).toBe(false);
  for (const spy of Object.values(spies)) expect(spy).not.toHaveBeenCalled();
});

it('loads only the feature whose property is set', async () => {
  const spies = loads();
  const modal = new WarModal();
  modal.heading = 'Steps';
  modal.steps = ['One', 'Two'];
  document.body.append(modal);
  await modal.updateComplete;
  expect(modal.shadowRoot!.querySelector('[part="steps"]')).not.toBeNull();
  expect(spies['wizard']).toHaveBeenCalledOnce();
  for (const [name, spy] of Object.entries(spies))
    if (name !== 'wizard') expect(spy).not.toHaveBeenCalled();
});
