import { afterEach, expect, it, vi } from 'vitest';
import { WarAlertDialog } from './war-alert-dialog.js';

const loads = () =>
  Object.fromEntries(
    Object.entries(WarAlertDialog.features).map(([name, feature]) => [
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
  const dialog = new WarAlertDialog();
  dialog.heading = 'Delete item?';
  dialog.description = 'This cannot be undone.';
  document.body.append(dialog);
  await dialog.updateComplete;
  const answer = dialog.show();
  await dialog.updateComplete;
  const root = dialog.shadowRoot!;
  expect(dialog.open).toBe(true);
  expect(root.querySelector('[part="description"]')?.textContent?.trim()).toBe(
    'This cannot be undone.',
  );
  expect(root.querySelector('[part="confirm"]')).not.toBeNull();
  expect(root.querySelector('[part="cancel"]')).not.toBeNull();
  dialog.close('cancel');
  await dialog.updateComplete;
  const result = await answer;
  expect(result.confirmed).toBe(false);
  for (const spy of Object.values(spies)) expect(spy).not.toHaveBeenCalled();
});

it('loads only the feature whose property is set', async () => {
  const spies = loads();
  const dialog = new WarAlertDialog();
  dialog.heading = 'Archive?';
  dialog.callout = 'Files stay in storage.';
  dialog.open = true;
  document.body.append(dialog);
  await dialog.updateComplete;
  expect(
    dialog.shadowRoot!.querySelector('[part="callout"]')?.textContent?.trim(),
  ).toBe('Files stay in storage.');
  expect(spies['details']).toHaveBeenCalledOnce();
  for (const [name, spy] of Object.entries(spies))
    if (name !== 'details') expect(spy).not.toHaveBeenCalled();
});
