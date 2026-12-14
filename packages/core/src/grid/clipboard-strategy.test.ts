import { describe, expect, it } from 'vitest';
import {
  chooseClipboardStrategy,
  copyWithFallback,
  createInternalClipboard,
} from './clipboard-strategy.js';

const secure = { secureContext: true, hasAsyncApi: true };

describe('clipboard strategy', () => {
  it('uses native events by default', () => {
    expect(chooseClipboardStrategy(secure)).toEqual({
      strategy: 'native-events',
    });
  });
  it('falls back to internal with a notice', () => {
    const c = chooseClipboardStrategy({
      ...secure,
      preferred: 'async-api',
      permissionDenied: true,
    });
    expect(c.strategy).toBe('internal');
    expect(c.notice).toContain('denied');
    expect(
      chooseClipboardStrategy({
        secureContext: false,
        hasAsyncApi: true,
        preferred: 'async-api',
      }).strategy,
    ).toBe('internal');
    expect(
      chooseClipboardStrategy({ ...secure, nativeBlocked: true }).strategy,
    ).toBe('async-api');
    expect(
      chooseClipboardStrategy({
        ...secure,
        nativeBlocked: true,
        permissionDenied: true,
      }).strategy,
    ).toBe('internal');
  });
  it('keeps the text internally when the async write fails', async () => {
    const internal = createInternalClipboard();
    const errors: unknown[] = [];
    const used = await copyWithFallback(
      'a\tb',
      { strategy: 'async-api' },
      internal,
      () => Promise.reject(new Error('no')),
      (e) => errors.push(e),
    );
    expect(used).toBe('internal');
    expect(internal.read()).toBe('a\tb');
    expect(errors).toHaveLength(1);
    expect(
      await copyWithFallback(
        'x',
        { strategy: 'async-api' },
        internal,
        async () => {},
      ),
    ).toBe('async-api');
  });
});
