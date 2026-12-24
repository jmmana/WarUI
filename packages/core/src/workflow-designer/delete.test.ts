import { describe, expect, it } from 'vitest';
import { planDeletion } from './delete.js';
import { readWorkflow } from './model.js';
import type { WorkflowValue } from './types.js';

const step = (id: string) => ({ id, type: 'action' });
const link = (from: string, to: string, output?: string) => ({
  id: `${from}-${to}`,
  from,
  to,
  ...(output && { output }),
});
const chain: WorkflowValue = {
  steps: ['a', 'b', 'c', 'd'].map(step),
  connections: [link('a', 'b', 'yes'), link('b', 'c'), link('c', 'd')],
};
const ends = (value: WorkflowValue) =>
  value.connections.map((c) => `${c.from}>${c.to}`);

describe('planDeletion', () => {
  it('cascade removes every connection of a deleted step', () => {
    const plan = planDeletion(chain, ['b'], { policy: 'cascade' });
    expect(ends(plan.value)).toEqual(['c>d']);
    expect(plan.edgeIds).toEqual(['a-b', 'b-c']);
  });

  it('bridge keeps the branch of the incoming connection', () => {
    const plan = planDeletion(chain, ['b'], { policy: 'bridge' });
    expect(plan.bridged).toEqual([
      { id: 'link-1', from: 'a', to: 'c', output: 'yes' },
    ]);
  });

  it('bridge never passes through a deleted neighbour', () => {
    const plan = planDeletion(chain, ['b', 'c'], { policy: 'bridge' });
    expect(plan.value.connections).toEqual([]);
  });

  it('bridge skips loops and repeats, and may take the first pair only', () => {
    const value: WorkflowValue = {
      steps: ['a', 'x', 'y', 'b'].map(step),
      connections: [
        link('a', 'x'),
        link('y', 'x'),
        link('x', 'a'),
        link('x', 'b'),
      ],
    };
    const all = planDeletion(value, ['x'], { policy: 'bridge' });
    expect(ends(all.value)).toEqual(['a>b', 'y>a', 'y>b']);
    expect(all.loops).toEqual(['a']);
    const first = planDeletion(value, ['x'], {
      policy: 'bridge',
      isFirstOnly: true,
    });
    expect(first.value.connections).toEqual([]);
  });

  it('block refuses a connected step', () => {
    const plan = planDeletion(chain, ['b'], { policy: 'block' });
    expect(plan.isBlocked).toBe(true);
    expect(plan.value).toBe(chain);
  });

  it('detach leaves empty ends that survive reading again', () => {
    const plan = planDeletion(chain, ['b'], { policy: 'detach' });
    expect(ends(plan.value)).toEqual(['a>null', 'null>c', 'c>d']);
    expect(readWorkflow(JSON.stringify(plan.value))).toEqual(plan.value);
  });

  it('skips what may not be deleted and reports unknown ids', () => {
    const value: WorkflowValue = {
      steps: [{ ...step('a'), deletable: false }, step('b'), step('c')],
      connections: [{ ...link('b', 'c'), deletable: false }],
    };
    const plan = planDeletion(value, ['a', 'b', 'b-c', 'z']);
    expect(plan.skippedIds).toEqual(['a', 'b', 'b-c']);
    expect(plan.unknownIds).toEqual(['z']);
    expect(plan.nodeIds).toEqual([]);
  });

  it('reports a step and its connection once', () => {
    const plan = planDeletion(chain, ['d', 'c-d']);
    expect(plan.edgeIds).toEqual(['c-d']);
  });
});
