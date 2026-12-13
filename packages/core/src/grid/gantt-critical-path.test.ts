import { describe, expect, it } from 'vitest';
import { scheduleGridGantt } from './gantt-critical-path.js';

describe('gantt critical path', () => {
  const tasks = [
    { id: 'a', duration: 2 },
    { id: 'b', duration: 3, dependsOn: ['a'] },
    { id: 'c', duration: 1, dependsOn: ['a'] },
    { id: 'd', duration: 2, dependsOn: ['b', 'c'] },
  ];
  it('schedules and finds the critical path', () => {
    const r = scheduleGridGantt(tasks);
    expect(r.start).toEqual({ a: 0, b: 2, c: 2, d: 5 });
    expect(r.end).toBe(7);
    expect(r.criticalPath).toEqual(['a', 'b', 'd']);
  });
  it('rejects cycles and unknown tasks', () => {
    expect(() =>
      scheduleGridGantt([
        { id: 'x', duration: 1, dependsOn: ['y'] },
        { id: 'y', duration: 1, dependsOn: ['x'] },
      ]),
    ).toThrow(/cycle/);
    expect(() =>
      scheduleGridGantt([{ id: 'x', duration: 1, dependsOn: ['nope'] }]),
    ).toThrow(/Unknown/);
  });
});
