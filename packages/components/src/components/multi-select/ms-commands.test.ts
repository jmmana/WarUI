import { describe, expect, it } from 'vitest';
import {
  multiSelectBulkMessage,
  multiSelectCommandStates,
  multiSelectRestore,
  multiSelectSnapshot,
} from './ms-commands.js';

describe('ms-commands', () => {
  it('evaluates predicates with a reason', () => {
    const s = multiSelectCommandStates(
      [
        {
          id: 'a',
          label: 'A',
          run: () => undefined,
          enabled: (sel) => sel.length > 1,
          reason: 'Pick two',
        },
        { id: 'b', label: 'B', run: () => undefined, visible: () => false },
      ],
      [1],
    );
    expect(s[0]).toMatchObject({
      enabled: false,
      reason: 'Pick two',
      visible: true,
    });
    expect(s[1]?.visible).toBe(false);
  });
  it('pluralizes and formats numbers', () => {
    const t = { one: '{n} item', other: '{n} items' };
    expect(multiSelectBulkMessage(1, t)).toBe('1 item');
    expect(multiSelectBulkMessage(1200, t, 'en')).toBe('1,200 items');
    expect(multiSelectBulkMessage(1200, t, 'de')).toBe('1.200 items');
    expect(multiSelectBulkMessage(2, {})).toBe('2');
  });
  it('round trips a snapshot', () => {
    const text = multiSelectSnapshot(['a', 2], { query: 'x' });
    expect(multiSelectRestore(text)).toEqual({
      values: ['a', 2],
      descriptor: { query: 'x' },
    });
    expect(multiSelectRestore('nope')).toBeUndefined();
    expect(multiSelectRestore('{"v":2}')).toBeUndefined();
  });
});
