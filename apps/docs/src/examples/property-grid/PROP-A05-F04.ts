import type { Example } from '../../lib/examples.js';
import {
  renderPropertyGrid,
  propertyGridSources,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F04',
  title: 'Sorting inside categories',
  description:
    'sortMode alphabetical sorts the rows of each category; sorting.categoryMode orders the headings.',
  expectedBehavior:
    'Rows go by label inside their category. Headings go by alphabet or as they first appear.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'sorting.categoryMode',
      type: 'select',
      default: 'alphabetical',
      options: [
        { value: 'alphabetical', label: 'alphabetical' },
        { value: 'firstAppearance', label: 'firstAppearance' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.sortMode = 'alphabetical';\ngrid.sorting = { categoryMode: 'firstAppearance' };",
  ),
  async render(target, values) {
    await renderPropertyGrid(target, {
      sortMode: 'alphabetical',
      sorting: {
        categoryMode: values['mode'] as 'alphabetical' | 'firstAppearance',
      },
      descriptors: [
        { key: 'width', category: 'Size' },
        { key: 'color', category: 'Look' },
        { key: 'height', category: 'Size' },
        { key: 'border', category: 'Look' },
        { key: 'name' },
      ],
      value: { width: 120, color: 'red', height: 40, border: 1, name: 'box' },
    });
  },
};

export default example;
