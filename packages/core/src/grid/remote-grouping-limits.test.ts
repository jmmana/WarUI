import { describe, expect, it } from 'vitest';
import {
  describeRemoteGroupingLimits,
  planRemoteGroupSelection,
} from './remote-grouping-limits.js';

describe('remote grouping limits', () => {
  it('lists one limit per missing capability', () => {
    const none = describeRemoteGroupingLimits().map((l) => l.code);
    expect(none).toEqual([
      'group-selection',
      'aggregates',
      'stale-counts',
      'aggregate-sort',
      'collapsed-export',
    ]);
    const all = describeRemoteGroupingLimits({
      serverAggregates: true,
      serverSortByAggregate: true,
      serverExport: true,
      liveCounts: true,
    });
    expect(all.map((l) => l.code)).toEqual(['group-selection']);
  });
  it('marks the limits that need the server', () => {
    expect(
      describeRemoteGroupingLimits()
        .filter((l) => l.needsServer)
        .map((l) => l.code),
    ).toEqual(['aggregates', 'aggregate-sort', 'collapsed-export']);
  });
  it('selects by ids only when the group is fully loaded', () => {
    expect(planRemoteGroupSelection(['ES'], 2, ['a', 'b']).mode).toBe('ids');
    const partial = planRemoteGroupSelection(['ES'], 5, ['a', 'b']);
    expect(partial.mode).toBe('group-descriptor');
    expect(partial.unloaded).toBe(3);
  });
});
