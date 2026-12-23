import { afterEach, expect, it, vi } from 'vitest';
import './war-search-box.js';
import type { WarSearchBox } from './war-search-box.js';

vi.mock('./features/popup.js', () => {
  throw new Error('offline');
});

afterEach(() => {
  document.body.innerHTML = '';
});

it('still searches when the popup code fails to load', async () => {
  const field = document.createElement('war-search-box') as WarSearchBox;
  field.suggestions = 'apple;banana';
  document.body.append(field);
  await field.updateComplete;
  const searched = vi.fn();
  field.addEventListener('war-search', searched);
  const input = field.shadowRoot!.querySelector('input')!;
  input.value = 'apple';
  input.dispatchEvent(new InputEvent('input', { bubbles: true }));
  await field.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 100));
  // The popup code never arrived: the field still points at the empty list.
  expect(field.shadowRoot!.querySelector('#list[hidden]')).not.toBeNull();
  input.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
  );
  await field.updateComplete;
  expect(searched).toHaveBeenCalled();
  expect(field.value).toBe('apple');
});
