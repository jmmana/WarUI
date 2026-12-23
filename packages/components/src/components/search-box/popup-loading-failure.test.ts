import { afterEach, expect, it, vi } from 'vitest';
import './war-search-box.js';

vi.mock('./features/popup.js', () => {
  throw new Error('offline');
});

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

it('still searches when the popup code fails to load', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const field = document.createElement('war-search-box');
  field.suggestions = 'apple;banana';
  document.body.append(field);
  await field.updateComplete;
  const searched = vi.fn();
  field.addEventListener('war-search', searched);
  const input = field.shadowRoot!.querySelector('input')!;
  input.value = 'apple';
  input.dispatchEvent(new InputEvent('input', { bubbles: true }));
  await vi.waitFor(() => expect(warn).toHaveBeenCalled());
  input.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
  );
  await field.updateComplete;
  expect(searched).toHaveBeenCalled();
  expect(field.value).toBe('apple');
});
