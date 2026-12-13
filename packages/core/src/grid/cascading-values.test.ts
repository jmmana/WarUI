import { describe, expect, it } from 'vitest';
import { getGridAvailableValues } from './cascading-values.js';

describe('cascading values', () => {
  const rows = [
    { country: 'ES', city: 'Madrid' },
    { country: 'ES', city: 'Sevilla' },
    { country: 'FR', city: 'Paris' },
  ];
  it('narrows by other filters', () => {
    expect(getGridAvailableValues(rows, 'city', { country: ['ES'] })).toEqual([
      'Madrid',
      'Sevilla',
    ]);
  });
  it('ignores its own filter and supports all scope', () => {
    expect(
      getGridAvailableValues(rows, 'country', { country: ['ES'] }),
    ).toEqual(['ES', 'FR']);
    expect(
      getGridAvailableValues(rows, 'city', { country: ['ES'] }, 'all'),
    ).toHaveLength(3);
  });
});
