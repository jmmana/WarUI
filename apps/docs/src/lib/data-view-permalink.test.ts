// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  formatPermalinkState,
  parsePermalinkState,
  PERMALINK_DEFAULTS,
  type PermalinkState,
} from './data-view-permalink.js';

const state: PermalinkState = {
  density: 'compact',
  selection: 'single',
  count: '1000',
  headers: false,
  sort: [{ field: 'price', direction: 'desc' }],
  selected: [3],
};

describe('data-view permalink', () => {
  it('restores the state exactly', async () => {
    await expect(
      parsePermalinkState(await formatPermalinkState(state)),
    ).resolves.toEqual({ state, notices: [] });
  });

  it('keeps the link of the default data short', async () => {
    const text = await formatPermalinkState(PERMALINK_DEFAULTS);
    expect(text.length).toBeLessThan(200);
  });

  it('ignores a removed option and lists it', async () => {
    const old = { ...state, density: 'spacious', theme: 'x' };
    const found = await parsePermalinkState(await formatPermalinkState(old));
    expect(found.state.density).toBe('standard');
    expect(found.notices).toEqual([
      'ignored density: spacious',
      'ignored theme: x',
    ]);
  });

  it('shows the defaults and a notice for a broken or other version', async () => {
    const broken = await parsePermalinkState('not-a-link');
    expect(broken.state).toEqual(PERMALINK_DEFAULTS);
    expect(broken.notices[0]).toContain('could not be read');
    const other = await formatPermalinkState({ ...state, v: 9 } as never);
    expect((await parsePermalinkState(other)).notices[0]).toContain(
      'version 9',
    );
  });

  it('drops sort entries and keys the list cannot use, and names them', async () => {
    const link = await formatPermalinkState({
      ...state,
      sort: [
        null,
        { field: 'secret', direction: 'asc' },
        { field: 'name', direction: 'up' },
        { field: 'price', direction: 'desc' },
      ],
      selected: [{ id: 1 }, 3, 'a', null],
    } as never);
    const found = await parsePermalinkState(link);
    expect(found.state.sort).toEqual([{ field: 'price', direction: 'desc' }]);
    expect(found.state.selected).toEqual([3, 'a']);
    expect(found.notices).toEqual([
      'ignored sort: null',
      'ignored sort: {"field":"secret","direction":"asc"}',
      'ignored sort: {"field":"name","direction":"up"}',
      'ignored selected: {"id":1}',
      'ignored selected: null',
    ]);
  });
});
