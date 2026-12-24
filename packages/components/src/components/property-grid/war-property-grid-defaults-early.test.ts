import { describe, expect, it, vi } from 'vitest';
import { featureModule } from '../../base/features.js';
// Not `full.js`: the grid code must not be here when the options are set.
import './war-property-grid.js';

describe('war-property-grid options set before the grid code', () => {
  it('PROP-A15-F02 F03 apply, and stay reactive', async () => {
    const grid = document.createElement('war-property-grid');
    grid.highlightNonDefault = true;
    grid.trackDirty = false;
    expect(featureModule(grid, 'grid')).toBeUndefined();
    grid.descriptors = { a: { type: 'number', defaultValue: 1 } };
    grid.updateStrategy = 'mutate';
    grid.value = { a: 2 };
    document.body.append(grid);
    const getClasses = () =>
      grid.shadowRoot!.querySelector('[data-row] .label')?.className;
    await vi.waitFor(() =>
      expect(getClasses()).toBe('label war-pg-highlight war-pg-nondefault'),
    );
    await grid.setValue('a', 3);
    await grid.updateComplete;
    expect(getClasses()).not.toContain('war-pg-dirty');
    grid.trackDirty = true;
    await grid.updateComplete;
    expect(getClasses()).toContain('war-pg-dirty');
    grid.highlightNonDefault = false;
    await grid.updateComplete;
    expect(getClasses()).toBe('label war-pg-highlight war-pg-dirty');
  });
});
