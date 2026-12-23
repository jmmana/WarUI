// The data source code arrives after the property is set: it must be asked once, and never when the
// request was cancelled or the source replaced in the meantime.
import { afterEach, expect, it, vi } from 'vitest';
import './war-combo-box.js';
import type { WarComboBox } from './war-combo-box.js';

const gate = vi.hoisted(() => {
  let open = (): void => {};
  const opened = new Promise<void>((done) => (open = done));
  return { opened, open: () => open() };
});

vi.mock('./features/async.js', async (load) => {
  await gate.opened;
  // The module only registers things; the loader reads these three names from it.
  return { ...(await load<object>()), styles: undefined, render: undefined, createController: undefined };
});

afterEach(() => document.body.replaceChildren());

const settle = async (): Promise<void> => {
  await vi.dynamicImportSettled();
  await new Promise((done) => setTimeout(done, 80));
};

/** Lets the element render; `updateComplete` waits for the code that the gate holds back. */
const tick = (): Promise<unknown> => new Promise((done) => setTimeout(done, 10));

/** A box that was given a source and focused and typed in while the code is still on its way. */
async function createWaiting(source: () => Promise<string[]>): Promise<WarComboBox> {
  const box = document.createElement('war-combo-box') as WarComboBox;
  box.label = 'Letter';
  box.debounce = 0;
  box.openOnFocus = true;
  box.dataSource = source;
  document.body.append(box);
  await tick();
  const input = box.shadowRoot!.querySelector<HTMLInputElement>('[part~=input]')!;
  input.focus();
  input.value = 'e';
  input.dispatchEvent(new Event('input'));
  await tick();
  return box;
}

it('asks the source at most once, and not after a cancel or a replacement', async () => {
  const kept = vi.fn(() => Promise.resolve(['Echo']));
  const cancelled = vi.fn(() => Promise.resolve(['Echo']));
  const replaced = vi.fn(() => Promise.resolve(['Echo']));
  const next = vi.fn(() => Promise.resolve(['Echo']));
  const box = await createWaiting(kept);
  const open = vi.fn(() => Promise.resolve(['Echo']));
  (await createWaiting(open)).toggleAttribute('open', true);
  (await createWaiting(cancelled)).cancelPending();
  (await createWaiting(replaced)).dataSource = next;
  gate.open();
  await settle();
  console.log('calls on load', kept.mock.calls.length, open.mock.calls.length, cancelled.mock.calls.length, replaced.mock.calls.length, next.mock.calls.length);
  expect(open.mock.calls.length).toBeLessThanOrEqual(1);
  const input = box.shadowRoot!.querySelector<HTMLInputElement>('[part~=input]')!;
  input.focus();
  input.value = 'ec';
  input.dispatchEvent(new Event('input'));
  await settle();
  expect(kept).toHaveBeenCalledTimes(1);
  expect(cancelled).not.toHaveBeenCalled();
  expect(replaced).not.toHaveBeenCalled();
  expect(next.mock.calls.length).toBeLessThanOrEqual(1);
});
