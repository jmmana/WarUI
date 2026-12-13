import { describe, expect, it } from 'vitest';
import { resolveGridHeaderRow } from './hidden-header-row.js';

describe('hidden header row', () => {
  it('keeps labels when hidden', () => {
    const r = resolveGridHeaderRow({
      showColumnHeaders: false,
      columns: [
        { id: 'a', header: 'A' },
        { id: 'b', accessibleLabel: 'Bee' },
        { id: 'c' },
      ],
    });
    expect(r.visible).toBe(false);
    expect(r.visuallyHiddenClass).toBe('sr-only');
    expect(r.labels.map((l) => l.label)).toEqual(['A', 'Bee', 'c']);
  });
  it('shows by default', () => {
    expect(
      resolveGridHeaderRow({ columns: [] }).visuallyHiddenClass,
    ).toBeUndefined();
  });
});
