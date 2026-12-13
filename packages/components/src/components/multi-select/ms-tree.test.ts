import { describe, expect, it } from 'vitest';
import {
  multiSelectEnforceGroupLimits,
  multiSelectGroupSummary,
  multiSelectNodeState,
  multiSelectOrderGroups,
  multiSelectToggleNode,
  multiSelectTreeOutput,
  multiSelectTriState,
  type MultiSelectNode,
} from './ms-tree.js';

const tree: MultiSelectNode[] = [
  {
    id: 'eu',
    children: [{ id: 'de' }, { id: 'fr' }, { id: 'xx', disabled: true }],
  },
  { id: 'as', children: [{ id: 'jp' }] },
];

describe('ms-tree', () => {
  it('tri-state', () => {
    expect(multiSelectTriState(['a', 'b'], [])).toBe('none');
    expect(multiSelectTriState(['a', 'b'], ['a'])).toBe('some');
    expect(multiSelectTriState(['a', 'b'], ['a', 'b'])).toBe('all');
    expect(multiSelectTriState([], ['a'])).toBe('none');
  });
  it('cascade skips disabled leaves and toggles back', () => {
    const on = multiSelectToggleNode(tree, 'eu', []);
    expect(on).toEqual(['de', 'fr']);
    expect(multiSelectToggleNode(tree, 'eu', on)).toEqual([]);
    expect(multiSelectToggleNode(tree, 'xx', [])).toEqual([]);
  });
  it('independent mode toggles one node', () => {
    expect(multiSelectToggleNode(tree, 'de', [], false)).toEqual(['de']);
  });
  it('node state reflects leaves', () => {
    expect(multiSelectNodeState(tree[0] as MultiSelectNode, ['de'])).toBe(
      'some',
    );
  });
  it('output strategies', () => {
    const sel = ['jp'];
    expect(multiSelectTreeOutput(tree, sel, 'leaves')).toEqual(['jp']);
    expect(multiSelectTreeOutput(tree, sel, 'top')).toEqual(['as']);
    expect(multiSelectTreeOutput(tree, sel, 'all')).toEqual(['as', 'jp']);
  });
  it('group limits veto', () => {
    const g = (v: string) => v[0];
    expect(
      multiSelectEnforceGroupLimits(['a1'], ['a1', 'a2'], g, { a: 1 }),
    ).toEqual(['a1']);
    expect(
      multiSelectEnforceGroupLimits(['a1'], ['a1', 'b1'], g, { a: 1 }),
    ).toEqual(['a1', 'b1']);
  });
  it('group summary', () => {
    const r = multiSelectGroupSummary(
      ['a', 'b', 'c'],
      new Map([
        ['G', ['a', 'b']],
        ['H', ['c', 'd']],
      ]),
    );
    expect(r.summaries).toEqual([{ group: 'G', count: 2 }]);
    expect(r.singles).toEqual(['c']);
  });
  it('group ordering', () => {
    const k = ['b', 'c', 'a'];
    expect(multiSelectOrderGroups(k)).toBe(k);
    expect(multiSelectOrderGroups(k, 'alpha')).toEqual(['a', 'b', 'c']);
    expect(multiSelectOrderGroups(k, ['c', 'a'])).toEqual(['c', 'a', 'b']);
    expect(multiSelectOrderGroups(k, (x, y) => y.localeCompare(x))).toEqual([
      'c',
      'b',
      'a',
    ]);
  });
});
