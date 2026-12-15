import { afterEach, expect, test } from 'vitest';
import './war-tree-grid.js';
import { featureModule } from '../../base/features.js';

afterEach(() => document.body.replaceChildren());

test('renders tree data without loading optional features', async () => {
  const grid = document.createElement('war-tree-grid');
  grid.columns = [{ field: 'name' }];
  grid.data = [{ id: 'a', name: 'Alpha' }];
  document.body.append(grid);
  await grid.updateComplete;
  expect(grid.shadowRoot?.textContent).toContain('Alpha');
  expect(featureModule(grid, 'toolbar')).toBeUndefined();
});
