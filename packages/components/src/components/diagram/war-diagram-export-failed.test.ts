import { expect, test, vi } from 'vitest';
import { WarDiagram } from './war-diagram.js';

vi.mock('./features/export-files.js', () => {
  throw new Error('chunk unavailable');
});

test('a failed export chunk rejects exportPng, reports the import and downloads nothing', async () => {
  const el = new WarDiagram();
  document.body.append(el);
  el.nodes = [{ id: 'a', x: 0, y: 0 }];
  await el.updateComplete;
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
  await expect(el.exportPng()).rejects.toThrow(/Could not load the export code/);
  const errors: unknown[] = [];
  el.addEventListener('war-import-error', (e) => errors.push((e as CustomEvent).detail));
  const input = el.shadowRoot!.querySelector<HTMLInputElement>('input[type="file"]')!;
  Object.defineProperty(input, 'files', { value: [{ text: () => Promise.resolve('{}') }] });
  input.dispatchEvent(new Event('change'));
  await vi.waitFor(() => expect(errors).toEqual([{ message: 'Could not load the import code.' }]));
  const select = el.shadowRoot!.querySelector<HTMLSelectElement>('[aria-label="Export"]')!;
  select.value = 'json';
  select.dispatchEvent(new Event('change'));
  await vi.waitFor(() => expect(errors).toHaveLength(2));
  expect(errors[1]).toEqual({ message: 'Could not load the export code.' });
  await el.updateComplete;
  expect(el.shadowRoot!.textContent).toContain('Could not load the export code.');
  expect(click).not.toHaveBeenCalled();
});
