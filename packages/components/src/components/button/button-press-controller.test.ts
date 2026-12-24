import { describe, expect, it, vi } from 'vitest';
import { ButtonPressController, buttonPressStyles } from './button-press.js';
import type { ButtonPressHost } from './button-press.js';

/** The host members a click reads, and the events the controller sends. */
function createHost(props: Partial<ButtonPressHost> = {}) {
  const host = Object.assign(document.createElement('div'), {
    doubleClickGuard: 0,
    throttleMs: 0,
    holdToConfirmMs: 0,
    confirmTimeout: 0,
    requestUpdate: () => undefined,
    ...props,
  });
  return host as unknown as ButtonPressHost;
}

const click = () => new MouseEvent('click');

describe('ButtonPressController, published in 2.0.0', () => {
  it('runs a click at once and throttles the next one', () => {
    const ignored = vi.fn();
    const press = new ButtonPressController(
      createHost({ throttleMs: 1000, onActivateIgnored: ignored }),
    );
    expect(press.gate(click(), vi.fn())).toBe('now');
    expect(press.gate(click(), vi.fn())).toBe('rejected');
    expect(ignored).toHaveBeenCalledWith({ reason: 'throttle' });
    expect(buttonPressStyles.cssText).toContain('ripple');
  });

  it('arms on the first click of two steps', () => {
    const press = new ButtonPressController(
      createHost({ confirmMode: 'two-step' }),
    );
    expect(press.gate(click(), vi.fn())).toBe('rejected');
    expect(press.armed).toBe(true);
    expect(press.gate(click(), vi.fn())).toBe('now');
  });

  it('runs after an asynchronous yes and not after a no', async () => {
    for (const [answer, times] of [
      [true, 1],
      [false, 0],
    ] as const) {
      const press = new ButtonPressController(
        createHost({ onBeforeActivate: () => Promise.resolve(answer) }),
      );
      const run = vi.fn();
      expect(press.gate(click(), run)).toBe('deferred');
      await Promise.resolve();
      await Promise.resolve();
      expect(run).toHaveBeenCalledTimes(times);
    }
  });
});
