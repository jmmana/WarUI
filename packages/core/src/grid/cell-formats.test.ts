import { describe, expect, it } from 'vitest';
import { createCellFormats } from './cell-formats.js';

const cells = [
  { rowId: 'r1', columnId: 'a' },
  { rowId: 'r1', columnId: 'locked' },
];

describe('cell formats', () => {
  it('applies a patch and skips locked columns', () => {
    const f = createCellFormats({ lockedColumns: ['locked'] });
    const result = f.apply(cells, { bold: true });
    expect(result.changes).toHaveLength(1);
    expect(result.rejected).toEqual([{ columnId: 'locked', reason: 'locked' }]);
    expect(f.get('r1', 'a')).toEqual({ bold: true });
    expect(f.get('r1', 'locked')).toBeUndefined();
  });
  it('rejects formats that are not allowed', () => {
    const f = createCellFormats({ allowed: ['bold'] });
    const result = f.apply(cells, { italic: true });
    expect(result.changes).toEqual([]);
    expect(result.rejected[0]!.reason).toBe('not-allowed');
  });
  it('replays changes and persists through a snapshot', () => {
    const f = createCellFormats();
    const { changes } = f.apply(cells, { fillToken: 'surface-warning' });
    f.replay(changes, 'reverse');
    expect(f.snapshot()).toEqual({});
    f.replay(changes, 'forward');
    const restored = createCellFormats({}, f.snapshot());
    expect(restored.get('r1', 'a')).toEqual({ fillToken: 'surface-warning' });
  });
});
