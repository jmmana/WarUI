import { describe, expect, it } from 'vitest';
import {
  gridRestoreViewState,
  gridSerializeViewState,
  gridSwitchViewMode,
} from './view-mode-switch.js';

const state = {
  grouping: ['r'],
  pivot: false,
  filters: { y: '2024' },
  viewMode: 'grid' as const,
};
const cols = [{ field: 'v', numeric: true }];
describe('view mode', () => {
  it('keeps state across switches', () => {
    const r = gridSwitchViewMode(state, 'bar', cols);
    expect(r.state).toEqual({ ...state, viewMode: 'bar' });
    expect(gridSwitchViewMode(r.state, 'grid', cols).state.filters).toEqual({
      y: '2024',
    });
  });
  it('clear message for unsupported configs', () => {
    expect(
      gridSwitchViewMode(state, 'bar', [{ field: 'n', numeric: false }])
        .message,
    ).toContain('numeric');
    expect(
      gridSwitchViewMode({ ...state, grouping: ['a', 'b'] }, 'pie', cols)
        .message,
    ).toContain('single grouping');
  });
  it('saved in state', () =>
    expect(
      gridRestoreViewState(
        gridSerializeViewState({ ...state, viewMode: 'line' }),
      ).viewMode,
    ).toBe('line'));
});
