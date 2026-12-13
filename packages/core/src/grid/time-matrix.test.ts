import { describe, expect, it } from 'vitest';
import { createGridTimeMatrix } from './time-matrix.js';

describe('time matrix', () => {
  it('work hours preset', () => {
    const m = createGridTimeMatrix();
    m.selectPreset('workHours');
    expect(m.size).toBe(40);
    expect(m.test(new Date(Date.UTC(2026, 0, 14, 10)))).toBe(true); // Wednesday 10:00
    expect(m.test(new Date(Date.UTC(2026, 0, 17, 10)))).toBe(false); // Saturday
  });
  it('zone offset shifts the weekday and hour', () => {
    const m = createGridTimeMatrix(-300);
    m.toggle(3, 5);
    expect(m.test(new Date(Date.UTC(2026, 0, 14, 10)))).toBe(true);
  });
});
