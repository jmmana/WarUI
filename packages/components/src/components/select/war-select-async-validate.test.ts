import { afterEach, describe, expect, it, vi } from 'vitest';
import { create, settle } from './select-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

type Restorable = { formStateRestoreCallback(state: unknown): void };

describe('WarSelect async validators', () => {
  it('SELE-A15-F10 is pending, debounced, cancels stale runs and reports', async () => {
    vi.useFakeTimers();
    const signals: AbortSignal[] = [];
    const el = await create({
      value: 'apple',
      asyncDebounce: 50,
      asyncValidators: [
        (v: unknown, signal: AbortSignal) => {
          signals.push(signal);
          return new Promise<string>((resolve) =>
            setTimeout(() => resolve(v === 'banana' ? 'Taken' : ''), 100),
          );
        },
      ],
    });
    expect(el.asyncPending).toBe(true);
    expect(signals.length).toBe(0);
    await vi.advanceTimersByTimeAsync(60);
    expect(signals.length).toBe(1);
    el.setValue('banana');
    await vi.advanceTimersByTimeAsync(60);
    expect(signals[0]!.aborted).toBe(true);
    await vi.advanceTimersByTimeAsync(200);
    await settle(el);
    expect(el.asyncPending).toBe(false);
    expect(el.reportValidity()).toBe(false);
  });
});

describe('WarSelect state restore', () => {
  it('SELE-A15-F24 honours restoreState', async () => {
    const el = await create({});
    const target = el as unknown as Restorable;
    target.formStateRestoreCallback('apple');
    expect(el.getValue()).toBe('apple');
    el.restoreState = false;
    target.formStateRestoreCallback('cherry');
    expect(el.getValue()).toBe('apple');
  });
});
