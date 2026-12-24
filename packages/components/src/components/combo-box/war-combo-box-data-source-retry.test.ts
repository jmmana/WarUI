// Text typed while the data source code cannot be downloaded shows the load error; the next
// keystroke tries again.
import { afterEach, expect, it, vi } from 'vitest';
import './war-combo-box.js';
import { WarComboBox } from './war-combo-box.js';

afterEach(() => document.body.replaceChildren());

/** Lets the element render; `updateComplete` waits for the code that a test holds back. */
const tick = (): Promise<unknown> => new Promise((done) => setTimeout(done, 10));

const settle = async (): Promise<void> => {
  await vi.dynamicImportSettled();
  await new Promise((done) => setTimeout(done, 80));
};

async function type(box: WarComboBox, text: string): Promise<void> {
  const input = box.shadowRoot!.querySelector<HTMLInputElement>('[part~=input]')!;
  input.focus();
  input.value = text;
  input.dispatchEvent(new Event('input'));
  await tick();
}

/** A box that was given a source and focused and typed in while the code is still on its way. */
async function createWaiting(source: ReturnType<typeof createSource>): Promise<WarComboBox> {
  const box = document.createElement('war-combo-box') as WarComboBox;
  box.label = 'Letter';
  box.debounce = 0;
  box.dataSource = source;
  document.body.append(box);
  await tick();
  await type(box, 'e');
  return box;
}

const createSource = () =>
  vi.fn((context: { query: string }) => Promise.resolve([`Echo ${context.query}`]));

const textOf = (box: WarComboBox, part: string): string =>
  box.shadowRoot!.querySelector(`[part~=${part}]`)?.textContent?.trim() ?? '';

it('shows the load error and tries again on the next keystroke', async () => {
  const load = vi
    .spyOn(WarComboBox.features.async, 'load')
    .mockRejectedValue(new Error('offline'));
  const source = createSource();
  const box = await createWaiting(source);
  await settle();
  expect(textOf(box, 'error')).toContain('Could not load results');
  expect(source).not.toHaveBeenCalled();
  load.mockRestore();
  await type(box, 'ec');
  await settle();
  expect(source).toHaveBeenCalledTimes(1);
  expect(source.mock.calls[0]![0].query).toBe('ec');
});
