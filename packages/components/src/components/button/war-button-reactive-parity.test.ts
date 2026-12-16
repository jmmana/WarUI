import { afterEach, expect, test, vi } from 'vitest';
import { WarButton } from './war-button.js';

afterEach(() => document.body.replaceChildren());
async function warButtonMount() {
  const button = new WarButton();
  button.textContent = 'Save';
  document.body.append(button);
  await button.updateComplete;
  return button;
}
test('F10 async activation recovers from rejection and ignores repeats', async () => {
  const button = await warButtonMount();
  let reject!: (reason: Error) => void;
  button.onActivate = vi.fn(
    () =>
      new Promise<void>((_, fail) => {
        reject = fail;
      }),
  );
  button.onSettled = vi.fn();
  // The activation feature loads on demand once onActivate is set.
  await button.updateComplete;
  button.click();
  await button.updateComplete;
  expect(button.getState().state).toBe('loading');
  button.click();
  expect(button.onActivate).toHaveBeenCalledOnce();
  const error = new Error('Offline');
  reject(error);
  await vi.waitFor(() => expect(button.getState().state).toBe('error'));
  expect(button.onSettled).toHaveBeenCalledWith(error);
});
test('F10 manual loading remains authoritative after promise resolution', async () => {
  const button = await warButtonMount();
  let resolve!: () => void;
  button.onActivate = () =>
    new Promise<void>((done) => {
      resolve = done;
    });
  button.click();
  button.loading = true;
  resolve();
  await Promise.resolve();
  await button.updateComplete;
  expect(button.getState().state).toBe('loading');
  button.loading = false;
  await button.updateComplete;
  expect(button.getState().state).not.toBe('loading');
});
test('F10 nonpromises stay idle and unmount aborts pending activation callbacks', async () => {
  const button = await warButtonMount();
  button.onActivate = () => 42;
  button.click();
  await button.updateComplete;
  expect(button.getState().state).toBe('idle');
  let resolve!: () => void;
  let signal!: AbortSignal;
  button.onActivate = (event) => {
    signal = event.signal;
    return new Promise<void>((done) => {
      resolve = done;
    });
  };
  button.onSettled = vi.fn();
  button.click();
  button.remove();
  resolve();
  await Promise.resolve();
  expect(signal.aborted).toBe(true);
  expect(button.onSettled).not.toHaveBeenCalled();
});
