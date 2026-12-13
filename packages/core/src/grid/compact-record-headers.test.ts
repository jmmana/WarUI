import { describe, expect, it } from 'vitest';
import {
  createGridRecordHeaderMode,
  getGridCompactHeaderLabel,
} from './compact-record-headers.js';

describe('compact record headers', () => {
  it('shortens labels', () => {
    expect(getGridCompactHeaderLabel('Qty')).toBe('Qty');
    expect(getGridCompactHeaderLabel('Date of Birth')).toBe('DOB');
    expect(getGridCompactHeaderLabel('Registration')).toBe('Regis…');
  });
  it('notifies only on change', () => {
    const seen: string[] = [];
    const m = createGridRecordHeaderMode('full', (x) => seen.push(x));
    m.set('full');
    m.set('compact');
    expect(seen).toEqual(['compact']);
    expect(m.mode).toBe('compact');
  });
});
