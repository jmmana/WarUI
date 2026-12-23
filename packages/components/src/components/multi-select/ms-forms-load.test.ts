import { afterEach, expect, it, vi } from 'vitest';
import { WarMultiSelect } from './war-multi-select.js';

vi.mock('./features/errors.js', () => {
  throw new Error('offline');
});

afterEach(() => {
  document.body.replaceChildren();
});

it('still shows a server error when the chip marks fail to download', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const el = new WarMultiSelect();
  el.options = ['Austria'];
  el.value = ['Austria'];
  document.body.append(el);
  await el.updateComplete;
  el.setErrors({ Austria: 'Gone' });
  await vi.waitFor(() => expect(warn).toHaveBeenCalled());
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[part=error]')?.textContent?.trim()).toBe('Gone');
  warn.mockRestore();
});
