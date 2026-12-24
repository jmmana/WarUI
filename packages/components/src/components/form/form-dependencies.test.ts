// FORM-A03-F18: fields checked again because another changed.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarFormFieldOptions } from './form-option-types.js';
import type { WarForm } from './war-form.js';
import {
  createMounted,
  getLines,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const BOXES = `<form>${['a', 'b', 'c']
  .map((name) => `<label>${name.toUpperCase()} <input name="${name}"></label>`)
  .join('')}</form>`;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const type = (name: string, text: string) => setTyped(`[name="${name}"]`, text);

/** Says the field must hold more than its source. */
const after =
  (source: string) =>
  (value: unknown, context: { getValue: (path: string) => unknown }) =>
    String(value) > String(context.getValue(source)) ? null : `after ${source}`;

async function mount(
  fields: Record<string, WarFormFieldOptions>,
  props: Partial<WarForm> = {},
) {
  const form = await createMounted(
    {
      validateOn: 'change',
      validators: { b: after('a'), c: after('b') },
      fields,
      ...props,
    },
    BOXES,
  );
  const runs: string[] = [];
  form.addEventListener('war-form-field-validated', (event) => {
    const { path, reason } = (
      event as CustomEvent<{ path: string; reason: string }>
    ).detail;
    runs.push(`${path}:${reason}`);
  });
  return { form, runs };
}

afterEach(() => (document.body.innerHTML = ''));

describe('dependent fields', () => {
  it('checks a chain of dependents again, as dependency', async () => {
    const { form, runs } = await mount({
      b: { dependsOn: ['a'] },
      c: { dependsOn: ['b'] },
    });
    await type('b', '5');
    await type('c', '9');
    runs.length = 0;
    await type('a', '7');
    expect(runs).toContain('b:dependency');
    expect(runs).toContain('c:dependency');
    expect(form.getFieldState('b').error).toBe('after a');
    expect(
      document.querySelector('[role="status"], [aria-live="polite"]'),
    ).not.toBeNull();
  });

  it('leaves an untouched dependent alone unless told always', async () => {
    const first = await mount({ b: { dependsOn: ['a'] } });
    await type('a', '1');
    expect(first.form.getFieldState('b').error).toBeUndefined();
    const second = await mount(
      { b: { dependsOn: ['a'] } },
      { revalidateDependents: 'always' },
    );
    await type('a', '1');
    expect(second.form.getFieldState('b').error).toBe('after a');
  });

  it('keeps a field with an empty list stale', async () => {
    const { form } = await mount({ b: { dependsOn: [] } });
    await type('a', '1');
    await type('b', '5');
    await type('a', '7');
    expect(form.getFieldState('b').error).toBeUndefined();
  });

  it('reports a circle and a missing field, and ends', async () => {
    const seen = vi.fn<(message: string) => void>();
    const { form, runs } = await mount({
      a: { dependsOn: ['b'] },
      b: { dependsOn: ['a', 'nothing'] },
    });
    form.addEventListener('war-form-dependency-error', (event) =>
      seen((event as CustomEvent<{ message: string }>).detail.message),
    );
    await type('a', '1');
    await type('b', '2');
    expect(seen.mock.calls.join()).toContain('form a circle');
    expect(seen.mock.calls.join()).toContain('"nothing", which is no field');
    expect(runs.length).toBeLessThan(10);
  });

  it('waits for the pause of the dependent, and skips a hidden one', async () => {
    const { form, runs } = await mount({
      b: { dependsOn: ['a'], debounceMs: 30 },
    });
    await type('b', '5');
    await wait(50);
    runs.length = 0;
    await type('a', '7');
    expect(runs.join()).not.toContain('b:');
    await wait(50);
    await updateSettled();
    expect(runs).toContain('b:dependency');
    expect(getLines()).toContain('after a');
    form.fields = { b: { dependsOn: ['a'], disabled: true } };
    await form.updateComplete;
    await type('a', '1');
    expect(form.getFieldState('b').error).toBeUndefined();
  });
});
