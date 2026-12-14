import { describe, expect, it } from 'vitest';
import {
  containerBreakpoint,
  hiddenColumnsForWidth,
  visibleColumnsForWidth,
  type ResponsiveColumn,
} from './responsive-columns.js';

const cols: ResponsiveColumn[] = [
  { id: 'name', width: 200 },
  { id: 'email', width: 240, priority: 2 },
  { id: 'phone', width: 160, priority: 3 },
  { id: 'status', width: 100, priority: 1 },
  { id: 'notes', width: 300, priority: 4, minContainerWidth: 1200 },
];

describe('responsive columns', () => {
  it('classifies the container width', () => {
    expect(containerBreakpoint(300)).toBe('small');
    expect(containerBreakpoint(600)).toBe('medium');
    expect(containerBreakpoint(900)).toBe('large');
    expect(containerBreakpoint(100, { small: 50, medium: 80 })).toBe('large');
  });
  it('keeps high priority columns and preserves order', () => {
    expect(visibleColumnsForWidth(cols, 320)).toEqual(['name', 'status']);
    expect(visibleColumnsForWidth(cols, 560)).toEqual([
      'name',
      'email',
      'status',
    ]);
    expect(visibleColumnsForWidth(cols, 700)).toEqual([
      'name',
      'email',
      'phone',
      'status',
    ]);
  });
  it('honours minContainerWidth and lists hidden columns', () => {
    expect(visibleColumnsForWidth(cols, 1300)).toContain('notes');
    expect(hiddenColumnsForWidth(cols, 320)).toEqual([
      'email',
      'phone',
      'notes',
    ]);
  });
  it('never returns an empty list', () => {
    expect(
      visibleColumnsForWidth([{ id: 'a', width: 500, priority: 1 }], 100),
    ).toEqual(['a']);
    expect(visibleColumnsForWidth([], 100)).toEqual([]);
  });
});
