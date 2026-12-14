import { describe, expect, it } from 'vitest';
import {
  gridAdapterEventName,
  gridAdapterPayloadField,
  gridCancelable,
  gridEventCatalogue,
  gridEventMappingTable,
} from './event-name-mapping.js';

describe('event mapping', () => {
  it('idiomatic names', () => {
    expect(gridAdapterEventName('react', 'row-click')).toBe('onRowClick');
    expect(gridAdapterEventName('angular', 'row-click')).toBe('rowClick');
    expect(gridAdapterEventName('blazor', 'sort-change')).toBe('OnSortChange');
    expect(gridAdapterEventName('vue', 'row-click')).toBe('row-click');
  });
  it('every event mapped in every adapter', () => {
    const t = gridEventMappingTable([
      'react',
      'vue',
      'angular',
      'blazor',
      'svelte',
    ]);
    expect(Object.keys(t)).toHaveLength(gridEventCatalogue.length);
    expect(Object.values(t).every((m) => Object.values(m).every(Boolean))).toBe(
      true,
    );
  });
  it('payload casing only for C#', () => {
    expect(gridAdapterPayloadField('blazor', 'rowKey')).toBe('RowKey');
    expect(gridAdapterPayloadField('react', 'rowKey')).toBe('rowKey');
  });
  it('cancelable', () =>
    expect([
      gridCancelable('before-edit'),
      gridCancelable('row-click'),
    ]).toEqual([true, false]));
});
