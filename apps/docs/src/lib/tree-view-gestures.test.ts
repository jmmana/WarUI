import { describe, expect, it } from 'vitest';
import { getGestureChecks } from './tree-view-gestures.js';

const getFailed = (...args: Parameters<typeof getGestureChecks>) =>
  getGestureChecks(...args).filter((check) => !check.passes);

describe('tree view gesture checklist', () => {
  it('passes every gesture in move mode', () => {
    for (const input of ['pointer', 'keyboard'] as const)
      expect(getFailed({ input, moveMode: true, drag: true })).toEqual([]);
  });

  it('fails dragging for a pointer user without move mode', () => {
    expect(
      getFailed({ input: 'pointer', moveMode: false, drag: true }),
    ).toHaveLength(1);
    expect(
      getFailed({ input: 'keyboard', moveMode: false, drag: true }),
    ).toEqual([]);
  });
});
