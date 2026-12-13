import { describe, expect, it } from 'vitest';
import { createGridFilterLink } from './linked-filters.js';

describe('linked filters', () => {
  it('maps selection to a target filter and clears', () => {
    const l = createGridFilterLink<{ id: string }>({
      sourceField: 'id',
      targetColumn: 'customerId',
    });
    expect(
      l.mapSelectionToFilter([{ id: 'a' }, { id: 'b' }, { id: 'a' }]),
    ).toEqual({ column: 'customerId', values: ['a', 'b'] });
    l.clearLinkedFilter();
    expect(l.current).toBeUndefined();
    expect(l.mapSelectionToFilter([])).toBeUndefined();
  });
});
