import { describe, expect, it } from 'vitest';
import { createGridCollaboration } from './collab-edits.js';

const ch = (value: unknown, baseVersion: number, user = 'u1') => ({
  rowId: 'r',
  field: 'f',
  value,
  user,
  baseVersion,
});
describe('collaboration', () => {
  it('applies and detects stale writes', () => {
    const events: string[] = [];
    const c = createGridCollaboration({ onEvent: (n) => events.push(n) });
    expect(c.receive(ch('a', 0))).toBe('applied');
    expect(c.receive(ch('b', 0, 'u2'))).toBe('conflict');
    expect(c.receive(ch('b', 1, 'u2'))).toBe('applied');
    expect(c.getValue('r', 'f')).toBe('b');
    expect(c.getVersion('r', 'f')).toBe(2);
    expect(events).toContain('conflict');
  });
  it('review mode holds changes and canApply gates', () => {
    const c = createGridCollaboration({
      reviewMode: true,
      canApply: (x) => x.user !== 'bad',
    });
    expect(c.receive(ch('a', 0))).toBe('pending');
    expect(c.getValue('r', 'f')).toBeUndefined();
    c.acceptPending();
    expect(c.getValue('r', 'f')).toBe('a');
    expect(c.receive(ch('x', 1, 'bad'))).toBe('denied');
  });
});
