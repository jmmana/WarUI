import { describe, expect, it } from 'vitest';
import { mapVueEditableGridProps } from './vue-editable-grid-compat.js';

describe('vue-editable-grid compat', () => {
  it('maps known props', () => {
    const r = mapVueEditableGridProps({ items: [1], fields: [], zebra: true });
    expect(r.options).toEqual({ rowData: [1], columns: [] });
    expect(r.unmapped).toEqual(['zebra']);
  });
});
