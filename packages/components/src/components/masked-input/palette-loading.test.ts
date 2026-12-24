import { afterEach, expect, it, vi } from 'vitest';
import './war-masked-input.js';

const getColor = (field: HTMLElement) =>
  field.style.getPropertyValue('--war-palette-1');

function mount() {
  const field = document.createElement('war-masked-input');
  field.mask = '999';
  document.body.append(field);
  return field;
}

afterEach(() => {
  document.body.innerHTML = '';
});

it('applies a palette set after the first render once its code arrives', async () => {
  const field = mount();
  await field.updateComplete;
  field.palette = 'categorical';
  await vi.waitFor(() => expect(getColor(field)).toMatch(/^#/));
});

it('accepts removal before the palette code arrives', async () => {
  const field = mount();
  field.palette = 'diverging';
  await field.updateComplete;
  field.remove();
  await new Promise((resolve) => setTimeout(resolve, 50));
  document.body.append(field);
  await vi.waitFor(() => expect(getColor(field)).toMatch(/^#/));
});
