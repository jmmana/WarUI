import { afterEach, expect, test } from 'vitest';
import './war-pivot-grid.js';
import { featureModule } from '../../base/features.js';

afterEach(() => document.body.replaceChildren());

test('renders the pivot core without loading the rule editor', async () => {
  const grid = document.createElement('war-pivot-grid');
  grid.data = [{ region: 'North', revenue: 10 }];
  grid.rows = ['region'];
  grid.values = [{ field: 'revenue', aggregate: 'sum' }];
  document.body.append(grid);
  await grid.updateComplete;
  expect(grid.shadowRoot?.textContent).toContain('North');
  expect(featureModule(grid, 'ruleEditor')).toBeUndefined();
});
