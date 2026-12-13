import { describe, expect, it } from 'vitest';
import {
  multiSelectErrorMessage,
  multiSelectErrorsVisible,
  multiSelectIsDirty,
  multiSelectRestoreValues,
  multiSelectServerIssues,
} from './ms-validation.js';

describe('ms-validation', () => {
  it('overrides messages and fills tokens', () => {
    expect(multiSelectErrorMessage('max', undefined, { n: 3 })).toBe(
      'Select at most 3 options.',
    );
    expect(multiSelectErrorMessage('max', { max: 'Max {n}!' }, { n: 2 })).toBe(
      'Max 2!',
    );
  });
  it('timing: blur then change', () => {
    const st = { touched: false, dirty: true, submitted: false };
    expect(multiSelectErrorsVisible('blur', 'change', st, false)).toBe(false);
    expect(
      multiSelectErrorsVisible(
        'blur',
        'change',
        { ...st, touched: true },
        false,
      ),
    ).toBe(true);
    expect(multiSelectErrorsVisible('blur', 'change', st, true)).toBe(true);
  });
  it('dirty is order-insensitive by default', () => {
    expect(multiSelectIsDirty(['b', 'a'], ['a', 'b'])).toBe(false);
    expect(multiSelectIsDirty(['b', 'a'], ['a', 'b'], true)).toBe(true);
    expect(multiSelectIsDirty(['a'], ['a', 'b'])).toBe(true);
  });
  it('server issues and restore', () => {
    expect(multiSelectServerIssues({ x: 'bad' })).toEqual([
      { key: 'x', message: 'bad' },
    ]);
    expect(multiSelectRestoreValues('["a","b"]', ['a'])).toEqual(['a']);
  });
});
