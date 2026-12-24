/** Blocked buttons, the Enter key and locked fields (FORM-A12 F07, F09, F20). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createMounted, setTyped, updateSettled } from './war-form-test-kit.js';

const MARKUP = `<form>
  <label>Name <input name="name" value="Ana" /></label>
  <label>News <input type="checkbox" name="news" /></label>
  <label>Note <textarea name="note"></textarea></label>
  <label>City <input name="city" /></label>
  <button type="submit">Send</button></form>`;

const get = <T extends Element = HTMLInputElement>(selector: string) =>
  document.querySelector<T>(selector)!;

function press(selector: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', {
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

describe('submitBlockedWhen', () => {
  it('blocks, says why and lets go once something changed', async () => {
    const onSubmit = vi.fn();
    const element = await createMounted(
      { onSubmit, submitBlockedWhen: ['pristine', 'invalid', 'pending'] },
      MARKUP,
    );
    await updateSettled();
    const button = get<HTMLButtonElement>('button');
    expect(element.submitBlockedReason).toBe('pristine');
    expect(button.getAttribute('aria-disabled')).toBe('true');
    const id = button.getAttribute('aria-describedby')!;
    expect(document.getElementById(id)?.textContent).toBe(
      'No changes to save.',
    );
    expect(element.getSubmitButtonProps!()).toMatchObject({
      'aria-disabled': 'true',
      'aria-describedby': id,
    });
    button.click();
    expect(await element.submit()).toBe(false);
    expect(onSubmit).not.toHaveBeenCalled();
    await setTyped('[name="name"]', 'Eva');
    expect(button.hasAttribute('aria-disabled')).toBe(false);
    expect(button.hasAttribute('aria-describedby')).toBe(false);
    button.click();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('puts pending first and can disable natively', async () => {
    const element = await createMounted(
      {
        onSubmit: () => new Promise(() => {}),
        submitBlockedWhen: ['pristine', 'pending'],
        disableMode: 'native',
      },
      MARKUP,
    );
    await setTyped('[name="name"]', 'Eva');
    void element.submit();
    await updateSettled();
    expect(element.submitBlockedReason).toBe('pending');
    expect(get<HTMLButtonElement>('button').disabled).toBe(true);
    element.abortSubmit!();
    await updateSettled();
    expect(get<HTMLButtonElement>('button').disabled).toBe(false);
  });
});

describe('enterKeySubmit', () => {
  const create = (props: object) => createMounted(props, MARKUP);

  it('leaves Enter alone when unset, but never an input method', async () => {
    await create({});
    expect(press('[name="name"]')).toBe(false);
    expect(press('[name="name"]', { isComposing: true })).toBe(true);
  });

  it('never stops fields and leaves buttons and textareas', async () => {
    await create({ enterKeySubmit: 'never' });
    expect(press('[name="name"]')).toBe(true);
    expect(press('button')).toBe(false);
    expect(press('textarea')).toBe(false);
  });

  it('lastField sends only from the last one, and can move on', async () => {
    const onSubmit = vi.fn();
    await create({
      enterKeySubmit: 'lastField',
      enterAdvancesFocus: true,
      onSubmit,
    });
    expect(press('[name="name"]')).toBe(true);
    expect(document.activeElement).toBe(get('[name="news"]'));
    expect(onSubmit).not.toHaveBeenCalled();
    press('[name="city"]');
    await updateSettled();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('modifier sends with Ctrl or Cmd, also from a textarea', async () => {
    const onSubmit = vi.fn();
    await create({ enterKeySubmit: 'modifier', onSubmit });
    expect(press('[name="name"]')).toBe(true);
    press('textarea', { ctrlKey: true });
    await updateSettled();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('leaves an exempt widget', async () => {
    await create({
      enterKeySubmit: 'never',
      isEnterSubmitExempt: (field: HTMLElement) => field.localName === 'input',
    });
    expect(press('[name="name"]')).toBe(false);
  });
});

describe('lockWhilePending', () => {
  async function createSlow(lockWhilePending: 'readonly' | 'trackChanges') {
    let answer = (): void => {};
    const element = await createMounted(
      {
        lockWhilePending,
        onSubmit: () => new Promise<void>((done) => (answer = done)),
      },
      MARKUP,
    );
    void element.submit();
    await updateSettled();
    return { element, answer: () => answer() };
  }

  it('readonly keeps fields focusable, and unlocks after', async () => {
    const { answer } = await createSlow('readonly');
    const name = get('[name="name"]');
    expect(name.readOnly).toBe(true);
    expect(name.getAttribute('aria-readonly')).toBe('true');
    expect(name.disabled).toBe(false);
    const box = get('[name="news"]');
    box.click();
    expect(box.checked).toBe(false);
    answer();
    await updateSettled();
    expect(name.readOnly).toBe(false);
    box.click();
    expect(box.checked).toBe(true);
  });

  it('trackChanges lists the edits, and only those stay dirty', async () => {
    const { element, answer } = await createSlow('trackChanges');
    await setTyped('[name="city"]', 'Lima');
    expect(element.changedSinceSubmit).toEqual(['city']);
    answer();
    await updateSettled();
    expect(element.changedSinceSubmit).toEqual(['city']);
    expect(Object.keys(element.formState.dirtyFields)).toEqual(['city']);
  });
});
