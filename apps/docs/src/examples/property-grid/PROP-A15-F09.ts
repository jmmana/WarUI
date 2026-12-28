import type { Example } from '../../lib/examples.js';
import {
  addButton,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A15-F09',
  title: 'Show changed only',
  description:
    'modifiedFilter leaves the rows away from their default, the edited ones, or both, with their parents.',
  expectedBehavior:
    'Pick a mode: only matching rows stay. A row reset under the filter stays until you move on.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: propertyGridSources("await grid.setModifiedFilter('any');"),
  async render(target) {
    const grid = await renderPropertyGrid(target, {
      toolbar: true,
      modifiedFilter: 'off',
      showResetButton: 'always',
      value: {
        title: 'Sales',
        lineWidth: 3,
        showLegend: true,
        size: { width: 100, height: 50 },
      },
      descriptors: {
        title: { type: 'string' },
        lineWidth: { type: 'number', defaultValue: 1 },
        showLegend: { type: 'boolean', defaultValue: true },
      },
    });
    for (const mode of ['off', 'nonDefault', 'dirty', 'any'] as const)
      addButton(target, mode, () => grid.setModifiedFilter(mode));
  },
};

export default example;
