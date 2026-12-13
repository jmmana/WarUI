import { describe, expect, it } from 'vitest';
import { createLegacyGridOptions } from './legacy-api-compat.js';

describe('legacy compat', () => {
  it('translates and warns', () => {
    const w: string[] = [];
    expect(
      createLegacyGridOptions(
        { data: [1], height: 5 },
        { data: 'rowData' },
        (m) => w.push(m),
      ),
    ).toEqual({ rowData: [1], height: 5 });
    expect(w).toEqual(['data is a legacy option, use rowData']);
  });
});
