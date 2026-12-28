/** Faults found in review of F17, F18, F21 and F25, each as it showed. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarFormValues } from './form-types.js';
import type { WarForm } from './war-form.js';
import { createMounted } from './war-form-test-kit.js';

const MARKUP = `<form><label>Name <input name="name" value="Ana" /></label><button type="submit">Send</button></form>`;
const POLICY = { maxAttempts: 4, baseDelay: 1000, jitter: false };
const fail = () => Promise.reject(new Error('offline'));
const create = (props: Partial<WarForm>) =>
  createMounted({ afterSuccess: 'keep', ...props } as Partial<WarForm>, MARKUP);
function createListener() {
  const said: string[] = [];
  const observer = new MutationObserver((records) => {
    for (const { target } of records) {
      const region = (
        target instanceof Element ? target : target.parentElement!
      ).closest('[aria-live]');
      const text = region?.textContent;
      const line = `${region?.getAttribute('aria-live')}: ${text}`;
      if (text && said.at(-1) !== line) said.push(line);
    }
  });
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
  });
  return said;
}
afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('retry, guesses and what is said when something goes wrong', () => {
  it('sends no more when a subscriber cancels as it hears of the retry', async () => {
    const onSubmit = vi.fn(fail);
    const element = await create({
      onSubmit,
      retryPolicy: POLICY,
    } as Partial<WarForm>);
    let answered: unknown;
    element.subscribe((state) => {
      if (state.retryAttempt === 2 && answered === undefined)
        answered = element.cancelRetry!();
    });
    vi.useFakeTimers();
    void element.submit();
    await vi.advanceTimersByTimeAsync(20000);
    expect({
      answered,
      calls: onSubmit.mock.calls.length,
      status: element.formState.submitStatus,
    }).toEqual({ answered: true, calls: 1, status: 'aborted' });
  });
  it('sends no more when shouldRetry aborts', async () => {
    const onSubmit = vi.fn(fail);
    const element = await create({
      onSubmit,
      retryPolicy: POLICY,
      shouldRetry: () => {
        element.abortSubmit!();
        return true;
      },
    } as Partial<WarForm>);
    vi.useFakeTimers();
    void element.submit();
    await vi.advanceTimersByTimeAsync(20000);
    expect({
      calls: onSubmit.mock.calls.length,
      status: element.formState.submitStatus,
    }).toEqual({ calls: 1, status: 'aborted' });
  });
  it('resolves submit() when onStaleResult throws', async () => {
    let end = () => {};
    const first = new Promise<void>((resolve) => (end = resolve));
    const onSubmit = vi
      .fn()
      .mockReturnValueOnce(first)
      .mockResolvedValue('new');
    const element = await create({
      onSubmit,
      resultPolicy: 'latestWins',
      duplicateSubmitStrategy: 'allow',
      onStaleResult: () => {
        throw new Error('app');
      },
    } as Partial<WarForm>);
    const slow = element.submit();
    await element.submit();
    end();
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const state = await Promise.race([
      slow.then(
        () => 'resolved',
        () => 'rejected',
      ),
      new Promise((r) => setTimeout(() => r('never'), 100)),
    ]);
    expect(state).toBe('resolved');
    expect(log).toHaveBeenCalled();
  });
  it('keeps the retry text after a fast failure', async () => {
    const element = await create({
      onSubmit: vi.fn(fail),
      retryPolicy: POLICY,
    } as Partial<WarForm>);
    const said = createListener();
    vi.useFakeTimers();
    void element.submit();
    await vi.advanceTimersByTimeAsync(900);
    expect(said.at(-1)).toMatch(/Trying again/i);
  });
  it.each(['abort', 'error', 'quiet'])(
    'says a taken back guess once: %s',
    async (way) => {
      let end = () => {};
      const element = await create({
        onSubmit: () =>
          new Promise((_r, reject) => (end = () => reject(new Error('no')))),
        onOptimistic: () => () => {},
        ...(way === 'quiet' && { liveAnnouncements: { enabled: false } }),
      } as Partial<WarForm>);
      const said = createListener();
      vi.useFakeTimers();
      void element.submit();
      await vi.advanceTimersByTimeAsync(500);
      if (way === 'error') end();
      else element.abortSubmit!();
      await vi.advanceTimersByTimeAsync(3000);
      const rolled = said.filter((line) =>
        /taken back|reverted|undone|rolled|restored|back/i.test(line),
      );
      expect(rolled).toHaveLength(way === 'quiet' ? 0 : 1);
    },
  );
  it('makes no further attempt after a reset during one', async () => {
    let end = () => {};
    const onSubmit = vi.fn(
      () =>
        new Promise(
          (_resolve, reject) => (end = () => reject(new Error('offline'))),
        ),
    );
    const element = await create({
      onSubmit,
      retryPolicy: POLICY,
    } as Partial<WarForm>);
    vi.useFakeTimers();
    void element.submit();
    await vi.advanceTimersByTimeAsync(100);
    document.querySelector('form')!.reset();
    end();
    await vi.advanceTimersByTimeAsync(20000);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
  it('gives each attempt its own values', async () => {
    const seen: string[] = [];
    const element = await create({
      onSubmit: (values: WarFormValues) => {
        seen.push(JSON.stringify(values));
        delete values.name;
        return fail();
      },
      retryPolicy: { ...POLICY, maxAttempts: 2 },
    } as Partial<WarForm>);
    vi.useFakeTimers();
    void element.submit();
    await vi.advanceTimersByTimeAsync(5000);
    expect(seen).toEqual(['{"name":"Ana"}', '{"name":"Ana"}']);
  });
  it('sends no more after a reset during the wait', async () => {
    const onSubmit = vi.fn(fail);
    const element = await create({
      onSubmit,
      retryPolicy: POLICY,
    } as Partial<WarForm>);
    vi.useFakeTimers();
    void element.submit();
    await vi.advanceTimersByTimeAsync(500);
    document.querySelector('form')!.reset();
    await vi.advanceTimersByTimeAsync(20000);
    expect({
      calls: onSubmit.mock.calls.length,
      status: element.formState.submitStatus,
    }).toEqual({ calls: 1, status: 'idle' });
  });
});
