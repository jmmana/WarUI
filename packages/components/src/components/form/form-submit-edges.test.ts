/** The edge cases #416 names for F01 to F06. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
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

describe('F01 to F03', () => {
  it('sends an empty object for a form with no field', async () => {
    const onSubmit = vi.fn();
    const element = await create(
      { onSubmit },
      `<form><button type="submit">Go</button></form>`,
    );
    await element.submit();
    expect(onSubmit.mock.calls[0]![0]).toEqual({});
  });

  it('warns of a nameless field and calls the latest handler', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    const first = vi.fn();
    const second = vi.fn();
    const element = await create(
      { onSubmit: first },
      `<form><input value="x" /><button type="submit">Go</button></form>`,
    );
    element.onSubmit = second;
    await element.submit();
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledOnce();
    expect(warn.mock.calls.join()).toContain('without a name');
    setDevMode(false);
  });

  it('takes a thenable, and goes straight to error on a throw', async () => {
    const element = await create({
      onSubmit: () => ({
        then: (done: (value: string) => void) => done('ok'),
      }),
    });
    await element.submit();
    expect(element.formState.submitResult).toBe('ok');
    element.onSubmit = () => {
      throw new Error('now');
    };
    await element.submit();
    expect(element.formState.submitStatus).toBe('error');
  });

  it('is quiet when removed while pending', async () => {
    const error = vi.spyOn(console, 'error');
    const { ends, onSubmit } = createSends();
    const onSubmitSuccess = vi.fn();
    const element = await create({ onSubmit, onSubmitSuccess });
    click();
    element.remove();
    ends[0]!.done();
    await wait();
    expect(onSubmitSuccess).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });

  it('takes an undefined result, and a new send clears the success', async () => {
    const { ends, onSubmit } = createSends();
    const element = await create({ onSubmit });
    click();
    ends[0]!.done(undefined);
    await wait();
    expect(element.formState.submitSucceeded).toBe(true);
    click();
    await wait();
    expect(element.formState.submitSucceeded).toBe(false);
  });
});

describe('F04 and F05', () => {
  it.each(['text', { code: 1 }, undefined])(
    'fails well on a rejection with %o',
    async (reason) => {
      const element = await create({
        errorSummary: true,
        // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the case under test
        onSubmit: () => Promise.reject(reason),
      });
      await element.submit();
      expect(element.formState.submitFailed).toBe(true);
      expect(element.formState.submitError).toBe(reason);
      await element.submit();
      expect(element.getErrors()['']).toHaveLength(1);
    },
  );

  it('keeps server messages of unknown and gone paths for the form', async () => {
    const element = await create({
      onSubmit: () => ({
        errors: { 'items[4].name': 'Gone', name: 'Taken' },
      }),
    });
    await element.submit();
    expect(element.getErrors()['name']).toEqual(['Taken']);
    expect(Object.values(element.getErrors()).flat()).toContain('Gone');
  });

  it('opens a collapsed section that holds the server error', async () => {
    const element = await create(
      { onSubmit: () => ({ errors: { name: 'Taken' } }) },
      `<form><details><summary>More</summary><input name="name" value="a" /></details>
       <button type="submit">Send</button></form>`,
    );
    await element.submit();
    await wait();
    expect(get<HTMLDetailsElement>('details').open).toBe(true);
    expect(document.activeElement).toBe(get('input'));
  });
});

describe('F06', () => {
  it('counts Enter and a click of one tick once', async () => {
    const { onSubmit } = createSends();
    const onSubmitIgnored = vi.fn();
    await create({ onSubmit, onSubmitIgnored });
    get<HTMLFormElement>('form').requestSubmit();
    click();
    await wait();
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmitIgnored).toHaveBeenCalledOnce();
  });

  it('drops the queued send when the form leaves', async () => {
    const { ends, onSubmit } = createSends();
    const element = await create({
      onSubmit,
      duplicateSubmitStrategy: 'queueLatest',
    });
    click();
    click();
    element.remove();
    ends[0]!.done();
    await wait();
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('runs the queued send after a failure', async () => {
    const { ends, onSubmit } = createSends();
    await create({ onSubmit, duplicateSubmitStrategy: 'queueLatest' });
    click();
    click();
    ends[0]!.fail();
    await wait();
    expect(onSubmit).toHaveBeenCalledTimes(2);
  });
});
