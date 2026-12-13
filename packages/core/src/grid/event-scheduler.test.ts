import { describe, expect, it } from 'vitest';
import { createGridScheduler } from './event-scheduler.js';

describe('event scheduler', () => {
  const make = () => [
    { id: 'a', resource: 'room1', start: 9, end: 10 },
    { id: 'b', resource: 'room1', start: 11, end: 12 },
  ];
  it('moves into free slots', () => {
    const s = createGridScheduler(make());
    expect(s.moveEvent('a', 13)).toEqual({ ok: true });
  });
  it('refuses conflicts unless allowed and reports them', () => {
    const seen: string[] = [];
    const strict = createGridScheduler(make(), {
      onConflict: (a, b) => seen.push(`${a}x${b}`),
    });
    expect(strict.moveEvent('a', 11)).toEqual({
      ok: false,
      reason: 'Conflicts with b',
    });
    expect(seen).toEqual(['axb']);
    expect(
      createGridScheduler(make(), { allowConflicts: true }).moveEvent('a', 11)
        .ok,
    ).toBe(true);
  });
  it('honours availability and unknown ids', () => {
    const s = createGridScheduler(make(), { availability: { room1: [8, 18] } });
    expect(s.moveEvent('a', 18).reason).toBe('Outside availability');
    expect(s.moveEvent('zzz', 9).reason).toBe('Unknown event');
  });
});
