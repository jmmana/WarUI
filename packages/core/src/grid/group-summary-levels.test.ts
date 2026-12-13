import { describe, expect, it } from 'vitest';
import {
  gridNavigableSummaries,
  gridShowsSummary,
} from './group-summary-levels.js';

const nodes = [
  { key: 'r', level: 0, expanded: true },
  { key: 'c1', level: 1, expanded: false },
  { key: 'c2', level: 1, expanded: true },
];
describe('summary levels', () => {
  it('root only', () =>
    expect(gridNavigableSummaries(nodes, 'root', false)).toEqual(['r']));
  it('children respect collapsed', () => {
    expect(gridNavigableSummaries(nodes, 'children', false)).toEqual(['c2']);
    expect(gridNavigableSummaries(nodes, 'children', true)).toEqual([
      'c1',
      'c2',
    ]);
  });
  it('all', () => expect(gridShowsSummary(nodes[1]!, 'all', true)).toBe(true));
});
