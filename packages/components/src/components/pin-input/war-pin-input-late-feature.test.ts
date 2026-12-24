import { afterEach, expect, it, vi } from 'vitest';
import { WarPinInput } from './war-pin-input.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('keeps the running countdown when another part arrives', async () => {
  const feature = WarPinInput.features.options;
  const real = feature.load.bind(feature);
  let release!: () => void;
  const gate = new Promise<void>((done) => (release = done));
  vi.spyOn(feature, 'load').mockImplementation(() => gate.then(real));
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
  const el = new WarPinInput();
  el.resendIn = 30;
  el.expiresIn = 60;
  document.body.append(el);
  // The countdown code is loaded on first use: wait until it has started its interval.
  await vi.waitFor(() => expect(vi.getTimerCount()).toBeGreaterThan(0), {
    timeout: 10_000,
  });
  vi.advanceTimersByTime(10_000);
  const left = () =>
    el as unknown as { resendLeft: number; expiresLeft: number };
  expect([left().resendLeft, left().expiresLeft]).toEqual([20, 50]);
  release();
  await el.updateComplete;
  expect([left().resendLeft, left().expiresLeft]).toEqual([20, 50]);
  // A real change still restarts it, even back to an earlier value.
  el.resendIn = 0;
  el.resendIn = 30;
  await el.updateComplete;
  expect(left().resendLeft).toBe(30);
});
