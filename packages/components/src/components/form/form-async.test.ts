// FORM-A03-F14 to F17: async validators, cancellation, failures and the cache.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarForm } from './war-form.js';
import {
  createMounted,
  createSubmitSpy,
  emitSubmit,
  getField,
  getLines,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const BOX = `<form><input name="v" aria-label="v" /><button type="submit">Send</button></form>`;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const input = () => getField('[name="v"]');
const type = (text: string) => setTyped('[name="v"]', text);

/** A server check that answers after `ms`; `admin` is taken. */
const createServer = (ms = 20) =>
  vi.fn(async (value: unknown) => {
    await wait(ms);
    return value === 'admin' ? 'taken' : null;
  });

const mount = (props: Partial<WarForm>) =>
  createMounted({ validateOn: 'change', ...props }, BOX);

/** The paths of the events of one name, as they come. */
function listen(form: WarForm, name: string) {
  const seen: Record<string, unknown>[] = [];
  form.addEventListener(`war-form-${name}`, (event) =>
    seen.push((event as CustomEvent<Record<string, unknown>>).detail),
  );
  return seen;
}

afterEach(() => (document.body.innerHTML = ''));

describe('FORM-A03-F14 async validators', () => {
  it('is pending until it settles, and says so', async () => {
    const form = await mount({ asyncValidators: { v: createServer() } });
    const started = listen(form, 'async-validation-start');
    const ended = listen(form, 'async-validation-end');
    await type('admin');
    expect(form.getFieldState('v').pending).toBe(true);
    expect(form.pending).toBe(true);
    expect(input().getAttribute('aria-busy')).toBe('true');
    expect(getField('button').getAttribute('aria-busy')).toBe('true');
    expect(getField('[data-war-pending]').textContent).toBe('Checking…');
    expect(getField('[data-war-pending]').getAttribute('role')).toBe('status');
    await wait(50);
    expect([form.pending, input().hasAttribute('aria-busy')]).toEqual([
      false,
      false,
    ]);
    expect(getLines()).toEqual(['taken']);
    expect(started).toEqual([{ path: 'v', runId: 1 }]);
    expect(ended).toEqual([{ path: 'v', runId: 1, result: 'taken' }]);
  });

  it('waits for the other checks unless told not to', async () => {
    const server = createServer();
    const form = await mount({
      asyncValidators: { v: server },
      fields: { v: { rules: { minLength: 3 } } },
    });
    await type('ab');
    expect(server).not.toHaveBeenCalled();
    form.asyncWhen = 'always';
    await type('a');
    expect(server).toHaveBeenCalledTimes(1);
  });

  it('runs several in order with the result model of the others', async () => {
    const form = await mount({
      fields: {
        v: {
          asyncValidators: [
            () => Promise.resolve({ key: 'weak', severity: 'warning' }),
            () => Promise.resolve({ key: 'used', message: 'Used.' }),
          ],
        },
      },
    });
    await type('abc');
    await wait(10);
    expect(form.getFieldState('v').errors).toMatchObject([
      { key: 'used', severity: 'error' },
    ]);
    expect(form.getFieldState('v').warnings).toMatchObject([{ key: 'weak' }]);
  });

  it('holds a submit until the answer', async () => {
    const form = await mount({ asyncValidators: { v: createServer() } });
    const sent = createSubmitSpy(form);
    input().value = 'admin';
    await emitSubmit();
    expect(sent).not.toHaveBeenCalled();
    await wait(60);
    expect(sent).not.toHaveBeenCalled();
    await type('ann');
    await wait(40);
    await emitSubmit();
    await wait(60);
    expect(sent).toHaveBeenCalledTimes(1);
  });
});

describe('FORM-A03-F15 stale checks', () => {
  it('aborts the older run and never applies it', async () => {
    const signals: AbortSignal[] = [];
    const form = await mount({
      asyncValidators: {
        // Ignores the signal, and the first answers last.
        v: async (value, _context, signal) => {
          signals.push(signal);
          await wait(value === 'admin' ? 60 : 10);
          return value === 'admin' ? 'taken' : null;
        },
      },
    });
    const cancelled = listen(form, 'async-validation-cancelled');
    await type('admin');
    await type('ann');
    expect(signals[0]!.aborted).toBe(true);
    await wait(100);
    expect(getLines()).toEqual([]);
    expect(cancelled).toEqual([{ path: 'v', runId: 1 }]);
    expect(form.getFieldState('v').validationRunId).toBe(2);
  });

  it('aborts on cancel, reset and unmount, and reports no error', async () => {
    const rejected = vi.fn(
      (_value: unknown, _context: unknown, signal: AbortSignal) =>
        new Promise((_resolve, reject) =>
          signal.addEventListener('abort', () =>
            reject(new Error('AbortError')),
          ),
        ),
    );
    const form = await mount({ asyncValidators: { v: rejected } });
    const cancelled = listen(form, 'async-validation-cancelled');
    await type('a');
    form.cancelPendingValidation!('v');
    await updateSettled();
    expect([form.pending, getLines()]).toEqual([false, []]);
    await type('ab');
    await form.reset();
    await updateSettled();
    await type('abc');
    input().remove();
    form.unmountPolicy = 'remove';
    await updateSettled();
    expect(form.pending).toBe(false);
    expect(cancelled).toHaveLength(3);
  });

  it('does not pass a submit whose check was cancelled', async () => {
    const form = await mount({ asyncValidators: { v: createServer(30) } });
    const sent = createSubmitSpy(form);
    input().value = 'ann';
    await emitSubmit();
    form.cancelPendingValidation!();
    await wait(60);
    expect(sent).not.toHaveBeenCalled();
  });
});

describe('FORM-A03-F16 failures', () => {
  const never = () => new Promise(() => {});

  it('times out as asyncTimeout, after aborting the signal', async () => {
    let held: AbortSignal | undefined;
    const form = await mount({
      asyncTimeoutMs: 20,
      asyncValidators: {
        v: (_value, _context, signal) => ((held = signal), never()),
      },
    });
    const failed = listen(form, 'async-validation-failed');
    await type('a');
    await wait(50);
    expect(held!.aborted).toBe(true);
    expect(form.getFieldState('v').errors).toMatchObject([
      { key: 'asyncTimeout', severity: 'error' },
    ]);
    expect(failed).toMatchObject([{ path: 'v', reason: 'asyncTimeout' }]);
  });

  it('maps a rejection by the policy', async () => {
    const down = () => Promise.reject(new Error('offline'));
    for (const onAsyncFailure of ['warning', 'ignore'] as const) {
      const form = await mount({
        onAsyncFailure,
        asyncValidators: { v: down },
      });
      const failed = listen(form, 'async-validation-failed');
      const sent = createSubmitSpy(form);
      await type('a');
      await wait(10);
      expect(failed[0]).toMatchObject({ reason: 'asyncFailed' });
      expect(form.getFieldState('v').invalid).toBe(false);
      expect(form.getFieldState('v').warnings).toHaveLength(
        onAsyncFailure === 'warning' ? 1 : 0,
      );
      await emitSubmit();
      await wait(20);
      expect(sent).toHaveBeenCalledTimes(1);
    }
  });

  it('retry asks the async validators alone', async () => {
    let isDown = true;
    const server = vi.fn(() =>
      isDown ? Promise.reject(new Error('offline')) : Promise.resolve(null),
    );
    const local = vi.fn(() => null);
    const form = await mount({
      asyncValidators: { v: server },
      validators: { v: local },
    });
    await type('a');
    await wait(10);
    expect(getLines()).toHaveLength(1);
    isDown = false;
    local.mockClear();
    expect(await form.retry!('v')).toBe(true);
    await updateSettled();
    expect([local.mock.calls.length, server.mock.calls.length]).toEqual([0, 2]);
    expect(getLines()).toEqual([]);
  });
});

describe('FORM-A03-F17 cache', () => {
  const settle = async (text: string) => {
    await type(text);
    await wait(30);
  };

  it('reuses an answer within the time limit, per the key', async () => {
    const server = createServer(5);
    const form = await mount({
      asyncValidators: { v: server },
      asyncCache: { ttlMs: 200, key: (value) => String(value).toLowerCase() },
    });
    const hits = listen(form, 'async-cache-hit');
    await settle('admin');
    await settle('bob');
    await settle('ADMIN');
    expect(server).toHaveBeenCalledTimes(2);
    expect(getLines()).toEqual(['taken']);
    expect(hits).toEqual([{ path: 'v', key: 'admin' }]);
    await wait(220);
    await settle('bob');
    expect(server).toHaveBeenCalledTimes(3);
    form.clearAsyncCache!('v');
    await settle('admin');
    expect(server).toHaveBeenCalledTimes(4);
  });

  it('shares a run for one key, keeps no failure and forgets the oldest', async () => {
    const server = createServer(40);
    const form = await mount({
      asyncValidators: { v: server },
      asyncCache: { maxEntries: 1 },
    });
    await type('ann');
    void form.checkValidity();
    await wait(80);
    expect(server).toHaveBeenCalledTimes(1);
    await settle('bea');
    await wait(30);
    await settle('ann');
    await wait(30);
    expect(server).toHaveBeenCalledTimes(3);
    const down = vi.fn(() => Promise.reject(new Error('offline')));
    const other = await mount({
      asyncValidators: { v: down },
      asyncCache: {},
    });
    await settle('a');
    await settle('b');
    await settle('a');
    expect(down).toHaveBeenCalledTimes(3);
    expect(other.pending).toBe(false);
  });
});
