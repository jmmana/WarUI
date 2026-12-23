// FORM-A03-F20: checks of the whole form.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarForm } from './war-form.js';
import { createMounted, setTyped, updateSettled } from './war-form-test-kit.js';

const BOXES = `<form><input name="a" aria-label="a"><input name="b" aria-label="b"></form>`;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const type = (name: string, text: string) => setTyped(`[name="${name}"]`, text);

const sum = vi.fn((values: Record<string, unknown>) => {
  const total = Number(values['a']) + Number(values['b']);
  return total === 100 ? null : `Off by ${100 - total}.`;
});

const mount = (props: Partial<WarForm> = {}) =>
  createMounted(
    { formValidators: [sum], formValidateOn: 'change', ...props },
    BOXES,
  );

afterEach(() => {
  document.body.innerHTML = '';
  sum.mockClear();
});

describe('form-level checks', () => {
  it('reads all values and keeps its messages apart', async () => {
    const form = await mount();
    const seen: unknown[] = [];
    form.addEventListener('war-form-form-validated', (event) =>
      seen.push((event as CustomEvent<{ valid: boolean }>).detail.valid),
    );
    await type('a', '60');
    expect(form.errors).toEqual(['Off by 40.']);
    expect(form.getFieldState('a').errors).toEqual([]);
    expect(form.valid).toBe(false);
    await type('b', '40');
    expect([form.errors, form.valid]).toEqual([[], true]);
    expect(seen).toEqual([false, true]);
  });

  it('runs once a tick however many fields are written', async () => {
    const form = await mount();
    await form.checkValidity();
    sum.mockClear();
    void form.setValue('a', '1');
    void form.setValue('b', '2');
    await updateSettled();
    expect(sum).toHaveBeenCalledTimes(1);
  });

  it('sends messages to the fields it names, and survives a throw', async () => {
    const form = await mount({ formValidators: [() => ({ b: 'Too low.' })] });
    await form.checkValidity();
    expect(form.getFieldState('b').error).toBe('Too low.');
    expect(form.errors).toEqual([]);
    form.formValidators = [
      () => {
        throw new Error('broke');
      },
    ];
    expect(await form.checkValidity()).toBe(false);
    expect(form.errors).toHaveLength(1);
  });

  it('cancels the async form check a newer value replaces', async () => {
    const signals: AbortSignal[] = [];
    const form = await mount({
      formValidators: [],
      formAsyncValidators: [
        async (values, _context, signal) => {
          signals.push(signal);
          await wait(30);
          return (values as { a: string }).a === '1' ? 'Over quota.' : null;
        },
      ],
    });
    await type('a', '1');
    await type('a', '2');
    await wait(60);
    expect(signals[0]!.aborted).toBe(true);
    expect(form.errors).toEqual([]);
    await type('a', '1');
    await wait(60);
    expect(form.errors).toEqual(['Over quota.']);
  });
});
