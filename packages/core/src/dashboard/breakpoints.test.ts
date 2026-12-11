// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createBreakpointTracker, defaultBreakpoints, defineBreakpoints, resolveBreakpoint } from './breakpoints.js';

describe('breakpoints', () => {
  it('resolves the widest matching breakpoint', () => {
    expect(resolveBreakpoint(0).name).toBe('xs');
    expect(resolveBreakpoint(767).name).toBe('sm');
    expect(resolveBreakpoint(768).columns).toBe(8);
    expect(resolveBreakpoint(5000).name).toBe('xl');
  });
  it('validates custom sets', () => {
    expect(() => defineBreakpoints([{ name: 'a', minWidth: 10, columns: 1 }])).toThrow();
    expect(() => defineBreakpoints([{ name: 'a', minWidth: 0, columns: 1 }, { name: 'a', minWidth: 5, columns: 2 }])).toThrow();
    expect(() => defineBreakpoints([{ name: 'a', minWidth: 0, columns: 0 }])).toThrow();
    expect(defineBreakpoints([{ name: 'b', minWidth: 9, columns: 2 }, { name: 'a', minWidth: 0, columns: 1 }]).map((b) => b.name)).toEqual(['a', 'b']);
    expect(defaultBreakpoints).toHaveLength(5);
  });
  it('applies hysteresis', () => {
    const seen: string[] = [];
    const t = createBreakpointTracker(defaultBreakpoints, { hysteresis: 20, onChange: (n) => seen.push(n.name) });
    t.update(700);
    t.update(770);
    expect(t.current()?.name).toBe('sm');
    t.update(790);
    expect(t.current()?.name).toBe('md');
    t.update(760);
    expect(t.current()?.name).toBe('md');
    t.update(740);
    expect(t.current()?.name).toBe('sm');
    expect(seen).toEqual(['md', 'sm']);
  });
});
