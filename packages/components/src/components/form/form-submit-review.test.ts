/** A failed send, its retry, the Enter key and locked controls (FORM-A12). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarFormSubmitHandler, WarFormValues } from './form-types.js';
import {
  createMounted,
  emitSubmit,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const MARKUP = `<form>
  <label>Name <input name="name" value="Ana" /></label>
  <label>City <input name="city" /></label>
  <button type="submit">Send</button></form>`;

const get = <T extends Element = HTMLInputElement>(selector: string) =>
  document.querySelector<T>(selector)!;

/** True when the event was stopped. */
function isStopped(selector: string, type: string, init: object = {}) {
  const Kind = type === 'keydown' ? KeyboardEvent : Event;
  const event = new Kind(type, {
    key: 'Enter',
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  get(selector).dispatchEvent(event);
  return event.defaultPrevented;
}

afterEach(() => (document.body.innerHTML = ''));

describe('submitBlockedWhen invalid', () => {
  it.each(['submit', 'retry'])(
    'does not count a failed send, so %s goes',
    async (way) => {
      const onSubmit = vi
        .fn<WarFormSubmitHandler>()
        .mockRejectedValueOnce(new Error('offline'));
      const element = await createMounted(
        { onSubmit, submitBlockedWhen: ['invalid'] },
        MARKUP,
      );
      await emitSubmit();
      await vi.waitFor(() => expect(element.formState.isValid).toBe(false));
      expect(element.submitBlockedReason).toBeUndefined();
      expect(get('button').hasAttribute('aria-disabled')).toBe(false);
      const sent = way === 'retry' ? element.retrySubmit!() : element.submit();
      expect(await sent).toBe(true);
      expect(onSubmit).toHaveBeenCalledTimes(2);
    },
  );

  it('still blocks on a message of the whole form from a rule', async () => {
    const element = await createMounted(
      {
        onSubmit: () => {},
        submitBlockedWhen: ['invalid'],
        formValidators: [() => 'Fix the whole form.'],
      },
      MARKUP,
    );
    await emitSubmit();
    await updateSettled();
    expect(element.submitBlockedReason).toBe('invalid');
  });
});

describe('a send that never reached the handler', () => {
  const upper = (values: WarFormValues) => ({
    ...values,
    name: String(values.name).toUpperCase(),
  });

  it('can go again, with its own values through the transforms', async () => {
    const onSubmit = vi.fn<WarFormSubmitHandler>();
    let isBroken = false;
    const element = await createMounted(
      {
        onSubmit,
        retryPayload: 'previous',
        afterSuccess: 'keep',
        transformValues: (values) => {
          if (isBroken) throw new Error('broken');
          return upper(values);
        },
      },
      MARKUP,
    );
    isBroken = true;
    await element.submit();
    expect(element.canRetry).toBe(true);
    isBroken = false;
    await element.submit();
    // Now one that fails after one that went through.
    await setTyped('[name="name"]', 'Eva');
    isBroken = true;
    await element.submit();
    expect(element.lastSubmission?.rawValues).toMatchObject({ name: 'Eva' });
    await setTyped('[name="name"]', 'Zoe');
    isBroken = false;
    expect(await element.retrySubmit!()).toBe(true);
    expect(onSubmit.mock.calls.at(-1)![0]).toMatchObject({ name: 'EVA' });
  });

  it('can go again after an abort during an async transform', async () => {
    const element = await createMounted(
      {
        onSubmit: () => {},
        transformValues: () => new Promise<void>(() => {}),
      },
      MARKUP,
    );
    void element.submit();
    await updateSettled();
    element.abortSubmit!();
    await updateSettled();
    expect(element.canRetry).toBe(true);
    expect(element.lastSubmission?.rawValues).toMatchObject({ name: 'Ana' });
  });
});

describe('Enter', () => {
  it('of an input method in Safari never sends', async () => {
    await createMounted({ enterKeySubmit: 'lastField' }, MARKUP);
    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    get<HTMLFormElement>('form').addEventListener('submit', onSubmit, true);
    expect(isStopped('[name="city"]', 'keydown', { keyCode: 229 })).toBe(true);
    await updateSettled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('keeps its policy inside an open panel', async () => {
    const element = await createMounted({ enterKeySubmit: 'never' }, MARKUP);
    const panel = document.createElement('div');
    panel.setAttribute('aria-expanded', 'true');
    element.replaceWith(panel);
    panel.append(element);
    await updateSettled();
    expect(isStopped('[name="name"]', 'keydown')).toBe(true);
  });
});

describe('lockWhilePending readonly', () => {
  const controls = ['range', 'color', 'file'];
  const markup = `<form>${controls
    .map((type) => `<input type="${type}" name="${type}" />`)
    .join('')}<button type="submit">Send</button></form>`;

  it.each(controls)('holds a %s control, and leaves Tab', async (type) => {
    const element = await createMounted(
      {
        onSubmit: () => new Promise(() => {}),
        lockWhilePending: 'readonly',
      },
      markup,
    );
    const field = `[type="${type}"]`;
    expect(isStopped(field, 'click')).toBe(false);
    void element.submit();
    await updateSettled();
    for (const event of ['click', 'mousedown', 'keydown', 'drop'])
      expect(isStopped(field, event)).toBe(true);
    expect(isStopped(field, 'keydown', { key: 'Tab' })).toBe(false);
  });
});
