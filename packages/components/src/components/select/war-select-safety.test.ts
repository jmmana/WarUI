import { describe, expect, it } from 'vitest';
import {
  duplicateValues,
  guardedLoad,
  initialValuePolicy,
  isolateLabel,
  limitOptions,
  plainCopy,
  rankRecent,
  restoreSelection,
  safeTemplate,
  safeUrl,
  sanitizeSearch,
} from './select-safety.js';

describe('WarSelect safety helpers', () => {
  it('SELE-A29 sanitises search, labels and urls', () => {
    expect(sanitizeSearch('a​b‮c')).toBe('abc');
    expect(isolateLabel('x‮y')).toBe('⁨xy⁩');
    expect(safeUrl('javascript:alert(1)')).toBeUndefined();
    expect(safeUrl('https://a.b')).toBe('https://a.b');
    expect(duplicateValues(['a', 'b', 'a'])).toEqual(['a']);
    expect(plainCopy(['<b>x</b>'])).toBe('x');
  });

  it('SELE-A29 limits, policy, templates', async () => {
    interface Node {
      label: string;
      children?: Node[];
    }
    const tree: Node[] = [{ label: 'abcdef', children: [{ label: 'deep' }] }];
    expect(
      limitOptions(tree, { maxOptions: 5, maxDepth: 1, maxLabel: 3 }),
    ).toEqual([{ label: 'abc', children: [] }]);
    expect(initialValuePolicy('z', ['a'], 'clear')).toBeNull();
    expect(() => initialValuePolicy('z', ['a'], 'throw')).toThrow();
    expect(
      safeTemplate(
        () => {
          throw new Error('x');
        },
        () => 'plain',
      )(1),
    ).toBe('plain');
    const load = guardedLoad(
      (signal) =>
        new Promise((_, no) =>
          signal.addEventListener('abort', () => no(new Error('aborted'))),
        ),
      5,
    );
    await expect(load.promise).rejects.toThrow('aborted');
  });

  it('SELE-A30 restore and recent ranking', () => {
    expect(restoreSelection('a', ['b'], 'clear')).toEqual({
      value: null,
      stale: true,
    });
    expect(restoreSelection('a', ['b'], 'keep').value).toBe('a');
    expect(
      rankRecent(
        [
          { value: 1, uses: 5 },
          { value: 2, uses: 1, pinned: true },
        ],
        2,
      ),
    ).toEqual([2, 1]);
  });
});
