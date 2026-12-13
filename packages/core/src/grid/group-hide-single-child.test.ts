import { describe, expect, it } from 'vitest';
import {
  gridVisibleGroupKeys,
  type GridGroupNode,
} from './group-hide-single-child.js';

const tree: GridGroupNode[] = [
  { key: 'A', children: [{ key: 'A1', children: [], rows: [1] }] },
  {
    key: 'B',
    children: [
      { key: 'B1', children: [], rows: [1, 2] },
      { key: 'B2', children: [], rows: [3] },
    ],
  },
];
describe('hide single child', () => {
  it('off keeps all', () =>
    expect(gridVisibleGroupKeys(tree, false)).toEqual([
      'A',
      'A1',
      'B',
      'B1',
      'B2',
    ]));
  it('true hides every single-child group', () =>
    expect(gridVisibleGroupKeys(tree, true)).toEqual(['B', 'B1']));
  it('leafGroupsOnly hides only leaf groups', () =>
    expect(gridVisibleGroupKeys(tree, 'leafGroupsOnly')).toEqual([
      'A',
      'B',
      'B1',
    ]));
});
