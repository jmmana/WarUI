import { afterEach, expect, test, vi } from 'vitest';
import './war-select.js';
import type { WarSelect } from './war-select.js';

vi.mock('./features/loader.js', () => {
  throw new Error('offline');
});

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

test('without the request code the list reports a load error', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  const loader = vi.fn(() => Promise.resolve([]));
  const el = document.createElement('war-select') as WarSelect;
  el.loader = loader;
  const failed = vi.fn();
  el.addEventListener('war-load-error', failed);
  document.body.append(el);
  await el.updateComplete;
  el.show();
  await vi.waitFor(() => expect(failed).toHaveBeenCalled());
  expect(loader).not.toHaveBeenCalled();
  expect(el.shadowRoot!.querySelector('[part=retry]')).not.toBeNull();
});
