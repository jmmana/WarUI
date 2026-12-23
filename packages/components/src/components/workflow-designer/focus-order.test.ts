import { describe, expect, it } from 'vitest';
import type { WorkflowValue } from '@warlockcode/warui-core/workflow-designer/types';
import { getGraphTarget, getNearest } from './focus-order.js';

const link = (from: string, to: string) => ({ id: `${from}-${to}`, from, to });
const flow: WorkflowValue = {
  steps: ['a', 'b', 'c', 'd'].map((id) => ({ id, type: 'action' })),
  connections: [link('a', 'b'), link('a', 'c'), link('c', 'd')],
};

describe('focus order', () => {
  it('follows the connections with and against the flow', () => {
    expect(getGraphTarget(flow, 'a', 'down', false)).toBe('b');
    expect(getGraphTarget(flow, 'd', 'up', false)).toBe('c');
    expect(getGraphTarget(flow, 'a', 'right', true)).toBe('b');
    expect(getGraphTarget(flow, 'a', 'up', false)).toBeUndefined();
  });

  it('crosses to the other steps of the same one', () => {
    expect(getGraphTarget(flow, 'b', 'right', false)).toBe('c');
    expect(getGraphTarget(flow, 'c', 'left', false)).toBe('b');
    expect(getGraphTarget(flow, 'b', 'left', false)).toBeUndefined();
  });

  it('finds the nearest place', () => {
    const places = [
      { id: 'far', x: 500, y: 0 },
      { id: 'near', x: 0, y: 90 },
    ];
    expect(getNearest(places, { id: 'gone', x: 0, y: 0 })).toBe('near');
  });
});
