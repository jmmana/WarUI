import { describe, expect, it } from 'vitest';
import { getSelectionOptions } from './selection-options.js';

describe('getSelectionOptions', () => {
  it.each(['single', 'checkbox', 'multiple'])('is on with only selectionMode %s', (selectionMode) => {
    expect(getSelectionOptions({ selectionMode })).toEqual({});
  });

  it('keeps the default mode and "none" off', () => {
    expect(getSelectionOptions({ selectionMode: 'multi' })).toBeUndefined();
    expect(getSelectionOptions({ selectionMode: 'none' })).toBeUndefined();
  });

  it('takes "multi" written as an attribute as the app\'s choice', () => {
    const host = { selectionMode: 'multi', hasAttribute: (name: string) => name === 'selection-mode' };
    expect(getSelectionOptions(host)).toEqual({});
  });

  it('returns the options of the app as they are, in any mode', () => {
    const selectionOptions = { maxSelection: 2 };
    expect(getSelectionOptions({ selectionMode: 'none', selectionOptions })).toBe(selectionOptions);
  });
});
