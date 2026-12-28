/** The edge cases #416 names for F08, F11 to F14 and F19. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarFormSubmitContext, WarFormValues } from './form-types.js';
import { setTyped, updateSettled } from './war-form-test-kit.js';
import {
  MARKUP,
  click,
  create,
  createSends,
  get,
  wait,
} from './__fixtures__/form-submit-test-kit.js';

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('F08', () => {
  it('does not send when an async validator rejects', async () => {
    const onSubmit = vi.fn();
    const element = await create({
      onSubmit,
      formAsyncValidators: [() => Promise.reject(new Error('down'))],
    });
    await element.submit();
    await wait();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(element.pending).toBe(false);
  });

  it('passes over a hidden or disabled field with a fault', async () => {
    const element = await create(
      { onSubmit: vi.fn() },
      `<form><input name="a" required disabled /><div hidden><input name="b" required /></div>
       <input name="c" required /><button type="submit">Send</button></form>`,
    );
    await element.submit();
    await wait();
    expect(document.activeElement).toBe(get('[name=c]'));
  });
});

describe('F11 and F12', () => {
  it('takes equal dates as unchanged, and can skip an empty send', async () => {
    const onSubmit = vi.fn();
    const element = await create({
      onSubmit,
      submitMode: 'dirty',
      emptyDirtySubmit: 'skip',
      initialValues: { name: 'Ana', at: new Date(2026, 0, 1) },
    });
    void element.setValue('at', new Date(2026, 0, 1));
    await element.submit();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('knows a button outside the form, and two of one name', async () => {
    const seen: (string | undefined)[] = [];
    document.body.innerHTML = '';
    await create(
      {
        onSubmit: (_v: unknown, context: WarFormSubmitContext) =>
          void seen.push(context.intent),
      },
      `${MARKUP.replace('<button type="submit">Send</button>', '<button name="intent" value="one">One</button><button name="intent" value="two">Two</button>')}
       <button form="page" name="intent" value="out">Outside</button>`,
    );
    for (const button of document.querySelectorAll('button')) {
      button.click();
      await wait();
    }
    expect(seen).toEqual(['one', 'two', 'out']);
  });
});

describe('F13 and F14', () => {
  it('sends nothing when onBeforeSubmit ends after the form left', async () => {
    let end: (go: boolean) => void = () => {};
    const onSubmit = vi.fn();
    const element = await create({
      onSubmit,
      onBeforeSubmit: () => new Promise<boolean>((done) => (end = done)),
    });
    click();
    element.remove();
    end(true);
    await wait();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('sends what onBeforeSubmit changed, and survives a listener that throws', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const onSubmit = vi.fn();
    const element = await create({
      onSubmit,
      onBeforeSubmit: () => {
        void element.setValue('name', 'Eva');
      },
      onSubmitStart: () => {
        throw new Error('page');
      },
    });
    await element.submit();
    expect(onSubmit.mock.calls[0]![0]).toEqual({ name: 'Eva' });
    expect(element.formState.submitStatus).toBe('success');
  });

  it('drops an answer that comes after an abort it ignored', async () => {
    const { ends, onSubmit } = createSends();
    const element = await create({ onSubmit });
    click();
    element.abortSubmit!();
    ends[0]!.done('late');
    await wait();
    expect(element.formState.submitStatus).toBe('aborted');
    expect(element.formState.submitResult).toBeUndefined();
  });

  it('calls no handler when aborted during an async transform', async () => {
    let end = () => {};
    const onSubmit = vi.fn();
    const element = await create({
      onSubmit,
      transformValues: (values: WarFormValues) =>
        new Promise<WarFormValues>((done) => (end = () => done(values))),
    });
    click();
    await updateSettled();
    element.abortSubmit!();
    end();
    await wait();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(element.formState.submitStatus).toBe('aborted');
  });
});

describe('F19', () => {
  it('keeps what was typed while pending, and fields the answer leaves out', async () => {
    const { ends, onSubmit } = createSends();
    const element = await create({ onSubmit, afterSuccess: 'keep' });
    click();
    await setTyped('[name=name]', 'Eva');
    ends[0]!.done({});
    await wait();
    expect(element.getValues()).toEqual({ name: 'Eva' });
    element.afterSuccess = 'reinitialize';
    element.onSubmit = () => ({ other: 1 });
    await element.submit();
    expect(element.getValues()['name']).toBe('Eva');
  });

  it('does not send the queued one after a reset', async () => {
    const { ends, onSubmit } = createSends();
    await create({ onSubmit, duplicateSubmitStrategy: 'queueLatest' });
    click();
    click();
    get<HTMLFormElement>('form').reset();
    ends[0]!.done();
    await wait();
    expect(onSubmit).toHaveBeenCalledOnce();
  });
});
