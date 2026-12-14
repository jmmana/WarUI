import { describe, expect, it } from 'vitest';
import {
  gridSyncPanels,
  type GridShowcasePanel,
} from './multi-adapter-showcase.js';

const panel = (adapter: string, failed = false): GridShowcasePanel => ({
  adapter,
  failed,
  state: { sort: [], filter: {}, page: 1 },
});
describe('multi-adapter showcase', () => {
  it('zero divergence after a synced action', () => {
    const panels = [panel('react'), panel('vue'), panel('angular')];
    panels[0]!.state = {
      sort: [{ field: 'name', direction: 'asc' }],
      filter: { q: 'a' },
      page: 2,
    };
    expect(gridSyncPanels(panels, 0)).toEqual({ diverged: [], errors: [] });
    expect(panels[2]?.state.page).toBe(2);
  });
  it('a failing panel is isolated', () => {
    const panels = [panel('react'), panel('vue', true), panel('angular')];
    panels[0]!.state = { sort: [], filter: {}, page: 5 };
    const r = gridSyncPanels(panels, 0);
    expect(r.diverged).toEqual(['vue']);
    expect(r.errors).toHaveLength(1);
    expect(panels[2]?.state.page).toBe(5);
  });
});
