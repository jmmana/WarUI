import { describe, expect, it } from 'vitest';
import { formatGridRelativeTime } from './relative-time.js';

describe('relative time', () => {
  const ref = Date.UTC(2026, 0, 15, 12);
  it('formats past and future', () => {
    expect(formatGridRelativeTime(ref - 3 * 3600 * 1000, ref)).toBe(
      '3 hours ago',
    );
    expect(formatGridRelativeTime(ref + 2 * 86400 * 1000, ref)).toBe(
      'in 2 days',
    );
    expect(formatGridRelativeTime(ref - 86400 * 1000, ref)).toBe('yesterday');
  });
  it('is deterministic for a fixed reference', () => {
    expect(formatGridRelativeTime(ref - 30 * 1000, ref)).toBe('30 seconds ago');
  });
});
