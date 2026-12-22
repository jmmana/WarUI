import { expect, test, vi } from 'vitest';
import { WarDiagram } from './war-diagram.js';

const gate = vi.hoisted(() => {
  let release!: () => void;
  const opened = new Promise<void>((resolve) => (release = resolve));
  return { opened, release: () => release() };
});

vi.mock('./features/export-files.js', async (original) => {
  await gate.opened;
  // The optional feature exports must exist on a mock, even as undefined.
  return { ...(await original<object>()), styles: undefined, render: undefined, createController: undefined };
});

test('toolbar export and import requested before the chunk loads both run once it arrives', async () => {
  const el = new WarDiagram();
  document.body.append(el);
  el.nodes = [{ id: 'a', x: 0, y: 0 }];
  await el.updateComplete;
  URL.createObjectURL = vi.fn(() => 'blob:x');
  URL.revokeObjectURL = vi.fn();
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
  const imported = vi.spyOn(el, 'importJson').mockImplementation(() => undefined);
  const select = el.shadowRoot!.querySelector<HTMLSelectElement>('[aria-label="Export"]')!;
  select.value = 'json';
  select.dispatchEvent(new Event('change'));
  const input = el.shadowRoot!.querySelector<HTMLInputElement>('input[type="file"]')!;
  Object.defineProperty(input, 'files', { value: [{ text: () => Promise.resolve('{}') }] });
  input.dispatchEvent(new Event('change'));
  expect(click).not.toHaveBeenCalled();
  expect(imported).not.toHaveBeenCalled();
  gate.release();
  await vi.waitFor(() => expect(click).toHaveBeenCalledTimes(1));
  await vi.waitFor(() => expect(imported).toHaveBeenCalledWith('{}'));
});
