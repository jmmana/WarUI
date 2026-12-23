// The data source code arrives after the property is set: text typed meanwhile is asked for once,
// and never when the request was cancelled or the source replaced.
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
  // The default, `revert`, drops the typed text when another box takes the focus.
  box.setAttribute('blur-behavior', 'keep');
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

it('asks once for the typed text when the code arrives, and not after a cancel or replacement', async () => {
  let release = (): void => {};
  const held = new Promise<void>((done) => (release = done));
  const feature = WarComboBox.features.async;
  const original = feature.load.bind(feature);
  vi.spyOn(feature, 'load').mockImplementation(async () => {
    await held;
    return original();
  });
  const cancelled = createSource();
  const replaced = createSource();
  const next = createSource();
  const open = createSource();
  const kept = createSource();
  const cancelledBox = await createWaiting(cancelled);
  cancelledBox.cancelPending();
  const replacedBox = await createWaiting(replaced);
  replacedBox.dataSource = next;
  const openBox = await createWaiting(open);
  const box = await createWaiting(kept); // the focused one
  // Set after the focus has moved on: losing it closes the list.
  for (const other of [cancelledBox, replacedBox, openBox])
    other.show();
  await tick();
  expect(textOf(box, 'loading')).toBe('Loading…');
  release();
  await settle();
  expect(kept).toHaveBeenCalledTimes(1);
  expect(kept.mock.calls[0]![0].query).toBe('e');
  expect(open).toHaveBeenCalledTimes(1);
  expect(next).toHaveBeenCalledTimes(1);
  expect(cancelled).not.toHaveBeenCalled();
  expect(replaced).not.toHaveBeenCalled();
});
