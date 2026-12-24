import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createMounted,
  emitSubmit,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const markup = `<form><fieldset data-war-group="step"><legend>Step</legend>
<input name="a" id="a" value="start"></fieldset>
<input name="b" id="b"><button type="submit">Send</button></form>`;

const props = {
  fields: {
    a: { rules: { required: true } },
    b: { rules: { required: true } },
  },
  groups: { step: {} },
};

type Change = CustomEvent<{
  previous: { valid: boolean };
  next: { valid: boolean };
}>;

describe('war-form validation state', () => {
  afterEach(() => (document.body.innerHTML = ''));

  it('answers frozen snapshots of fields, groups and the form', async () => {
    const form = await createMounted(
      { ...props, validateOn: 'change' },
      markup,
    );
    await updateSettled();
    const before = form.state!;
    expect(before).toMatchObject({
      valid: true,
      dirty: false,
      validated: false,
    });
    expect(form.state).toBe(before);
    expect(Object.isFrozen(before.fields['a'])).toBe(true);
    const field = form.getFieldState('a');
    expect(Object.isFrozen(field)).toBe(true);
    await setTyped('#a', '');
    expect(field.invalid).toBe(false);
    expect(form.getFieldState('a')).toMatchObject({
      invalid: true,
      valid: false,
      validated: true,
      dirty: true,
    });
    expect(form.getGroupState!('step')).toMatchObject({
      valid: false,
      invalid: true,
      dirty: true,
      validated: true,
      pending: false,
    });
    expect(form.state!.invalid).toBe(true);
    await setTyped('#a', 'start');
    expect(form.state!.dirty).toBe(false);
  });

  it('is touched at the first blur', async () => {
    const form = await createMounted(props, markup);
    const input = form.querySelector<HTMLInputElement>('#b')!;
    input.focus();
    expect(form.getFieldState('b').touched).toBe(false);
    input.blur();
    await updateSettled();
    expect(form.getFieldState('b').touched).toBe(true);
    expect(form.state!.touched).toBe(true);
  });

  it('emits once per tick, and only when something moved', async () => {
    const form = await createMounted(props, markup);
    await updateSettled();
    const seen: Change['detail'][] = [];
    form.addEventListener('war-form-validation-state-change', (event) =>
      seen.push((event as Change).detail),
    );
    await emitSubmit();
    expect(seen.length).toBeGreaterThan(0);
    expect(seen[0]!.previous.valid).toBe(true);
    expect(seen.at(-1)!.next.valid).toBe(false);
    const count = seen.length;
    await emitSubmit();
    expect(seen).toHaveLength(count);
    await form.setValue('a', 'x');
    await form.setValue('b', 'y');
    await updateSettled();
    expect(seen).toHaveLength(count + 1);
  });

  it('runs a selector only for its slice, and lets it leave', async () => {
    const form = await createMounted(
      { ...props, validateOn: 'change' },
      markup,
    );
    await updateSettled();
    const slice = vi.fn<(value: unknown) => void>();
    const stop = form.subscribe(
      (state) => state.errors['b'],
      (value) => {
        slice(value);
        stop();
      },
    );
    await setTyped('#a', 'other');
    expect(slice).not.toHaveBeenCalled();
    await setTyped('#b', 'x');
    await setTyped('#b', '');
    expect(slice).toHaveBeenCalledTimes(1);
    await setTyped('#b', 'again');
    expect(slice).toHaveBeenCalledTimes(1);
  });

  it('reads pending during a run', async () => {
    const form = await createMounted(
      { ...props, asyncValidators: { b: () => new Promise(() => {}) } },
      markup,
    );
    await setTyped('#b', 'x');
    await setTyped('#a', 'y');
    await emitSubmit();
    expect(form.state!.pending).toBe(true);
    expect(form.state!.fields['b']!.pending).toBe(true);
    form.cancelPendingValidation!();
    await updateSettled();
    expect(form.state!.pending).toBe(false);
  });
});
