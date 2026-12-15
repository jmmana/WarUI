import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { WarUITestMode } from '../../base/dev-warn.js';
import { WarBottomSheet } from './war-bottom-sheet.js';

const loads = () =>
  Object.fromEntries(
    Object.entries(WarBottomSheet.features).map(([name, feature]) => [
      name,
      vi.spyOn(feature, 'load'),
    ]),
  );

beforeAll(() => {
  WarUITestMode.instantTransitions = true;
});

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

it('renders and opens the core with no feature loaded', async () => {
  const spies = loads();
  const sheet = new WarBottomSheet();
  sheet.heading = 'Options';
  sheet.textContent = 'Body content';
  document.body.append(sheet);
  await sheet.updateComplete;
  await sheet.openSheet();
  await sheet.updateComplete;
  const root = sheet.shadowRoot!;
  expect(sheet.open).toBe(true);
  expect(root.querySelector('[part="heading"]')?.textContent?.trim()).toBe(
    'Options',
  );
  expect(root.querySelector('[part="close-button"]')).not.toBeNull();
  expect(root.querySelector('[part="edge"]')).toBeNull();
  await sheet.closeSheet();
  await sheet.updateComplete;
  expect(sheet.open).toBe(false);
  for (const spy of Object.values(spies)) expect(spy).not.toHaveBeenCalled();
});

it('loads only the feature whose property is set', async () => {
  const spies = loads();
  const sheet = new WarBottomSheet();
  sheet.heading = 'Edge';
  sheet.edgeReveal = true;
  document.body.append(sheet);
  await sheet.updateComplete;
  expect(sheet.shadowRoot!.querySelector('[part="edge"]')).not.toBeNull();
  expect(spies['edgeReveal']).toHaveBeenCalledOnce();
  for (const [name, spy] of Object.entries(spies))
    if (name !== 'edgeReveal') expect(spy).not.toHaveBeenCalled();
});
