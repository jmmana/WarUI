import { describe, expect, it } from 'vitest';
import {
  dashboardCreateBreakpointScope,
  dashboardCreateSyncGuard,
  dashboardEditTargets,
  dashboardExportResponsive,
  dashboardFocusAfterBreakpoint,
  dashboardForcedBreakpointWidth,
  dashboardImportResponsive,
  dashboardInitialBreakpoint,
  dashboardSizeClass,
} from './responsive-policy.js';

const mins = { sm: 0, md: 768, lg: 1200 };
describe('responsive-policy', () => {
  it('edit scope and round trip', () => {
    expect(dashboardEditTargets('lg', ['lg', 'md', 'sm'], new Set(['md']), true)).toEqual(['lg', 'md']);
    expect(dashboardEditTargets('lg', ['lg', 'md'], new Set(['md']), false)).toEqual(['lg']);
    const json = dashboardExportResponsive({ layouts: {}, derive: {}, hidden: {}, constraints: {} });
    expect(dashboardImportResponsive(json).state?.version).toBe(1);
    expect(dashboardImportResponsive('{"version":9}').error).toContain('version');
  });
  it('forced, focus, hint, size class, scopes, sync', () => {
    expect(dashboardForcedBreakpointWidth('md', mins, 1000, 'scale').scale).toBeCloseTo(1000 / 768 > 1 ? 1 : 1000 / 768);
    expect(dashboardForcedBreakpointWidth('lg', mins, 600, 'scale').scale).toBe(0.5);
    expect(dashboardFocusAfterBreakpoint('b', ['a', 'c'], ['a', 'b', 'c'])).toBe('c');
    expect(dashboardInitialBreakpoint(900, mins, 'sm')).toBe('md');
    expect(dashboardInitialBreakpoint('lg', mins, 'sm')).toBe('lg');
    expect(dashboardSizeClass(200)).toBe('compact');
    expect(dashboardSizeClass(700)).toBe('expanded');
    const a = dashboardCreateBreakpointScope(mins);
    const b = dashboardCreateBreakpointScope(mins);
    a.resize(1300);
    b.resize(400);
    expect([a.current(), b.current()]).toEqual(['lg', 'sm']);
    const g = dashboardCreateSyncGuard('me');
    expect(g.receive({ source: 'other', key: 'k', revision: 2 }, 'k')).toBe('apply');
    expect(g.receive({ source: 'me', key: 'k', revision: 3 }, 'k')).toBe('ignore');
  });
});
