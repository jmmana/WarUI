import { afterEach, expect, it, vi } from 'vitest';
import './war-masked-input.js';

vi.mock('./features/palette.js', () => {
  throw new Error('offline');
});

afterEach(() => {
  document.body.innerHTML = '';
});

it('keeps formatting when the palette code fails to load', async () => {
  const field = document.createElement('war-masked-input');
  field.mask = '999';
  field.palette = 'categorical';
  document.body.append(field);
  await field.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 100));
  field.value = '123';
  await field.updateComplete;
  expect(field.value).toBe('123');
  expect(field.style.getPropertyValue('--war-palette-1')).toBe('');
});
