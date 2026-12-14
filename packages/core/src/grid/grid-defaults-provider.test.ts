import { afterEach, describe, expect, it } from 'vitest';
import {
  gridMergeProviders,
  gridResetDefaults,
  gridResolveRenderer,
  gridSetDefaults,
} from './grid-defaults-provider.js';

afterEach(() => gridResetDefaults());
describe('defaults provider', () => {
  it('grids use provider renderers', () =>
    expect(
      gridResolveRenderer('date', undefined, [
        { renderers: { date: 'short-date' } },
      ]),
    ).toBe('short-date'));
  it('grid-level overrides provider', () =>
    expect(
      gridResolveRenderer('date', { date: 'iso' }, [
        { renderers: { date: 'short-date' } },
      ]),
    ).toBe('iso'));
  it('nested providers merge', () => {
    const m = gridMergeProviders([
      { renderers: { date: 'a', money: 'm' } },
      { renderers: { date: 'b' } },
    ]);
    expect(m.renderers).toEqual({ date: 'b', money: 'm' });
  });
  it('setGridDefaults is global', () => {
    gridSetDefaults({ renderers: { bool: 'check' } });
    expect(gridResolveRenderer('bool', undefined, [])).toBe('check');
  });
});
