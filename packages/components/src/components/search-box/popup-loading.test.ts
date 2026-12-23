import { afterEach, expect, it, vi } from 'vitest';
import './war-search-box.js';
import type { WarSearchBox } from './war-search-box.js';

function mount() {
  const field = document.createElement('war-search-box') as WarSearchBox;
  field.suggestions = 'apple;banana';
  document.body.append(field);
  return field;
}

const type = (field: HTMLElement, value: string) => {
  const input = field.shadowRoot!.querySelector('input')!;
  input.value = value;
  input.dispatchEvent(new InputEvent('input', { bubbles: true }));
};
const getOptions = (field: HTMLElement) =>
  field.shadowRoot!.querySelectorAll('[role="option"]');

afterEach(() => {
  document.body.innerHTML = '';
});

it('keeps the field pointing at a list until the popup code arrives', async () => {
  const field = mount();
  await field.updateComplete;
  type(field, 'a');
  await field.updateComplete;
  expect(field.shadowRoot!.querySelector('#list')).not.toBeNull();
  await vi.waitFor(() => expect(getOptions(field).length).toBeGreaterThan(0));
});

it('accepts removal before the popup code arrives', async () => {
  const field = mount();
  await field.updateComplete;
  type(field, 'a');
  field.remove();
  await new Promise((resolve) => setTimeout(resolve, 50));
  document.body.append(field);
  type(field, 'ap');
  await vi.waitFor(() => expect(getOptions(field).length).toBeGreaterThan(0));
});
