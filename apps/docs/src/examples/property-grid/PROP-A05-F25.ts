import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F25',
  title: 'Order of one category',
  description:
    'sorting.categories sorts a category its own way, whatever sortMode says.',
  expectedBehavior:
    'Transform keeps the chosen order while the other categories follow sortMode. In the alphabetical view there are no categories and no override.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'sortMode',
      type: 'select',
      default: 'alphabetical',
      options: [
        { value: 'alphabetical', label: 'alphabetical' },
        { value: 'declaration', label: 'declaration' },
      ],
    },
    {
      name: 'own',
      label: 'Transform',
      type: 'select',
      default: 'declaration',
      options: [
        { value: 'declaration', label: 'declaration' },
        { value: 'order', label: 'order' },
        { value: 'alphabetical', label: 'alphabetical' },
        { value: 'none', label: 'none' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.sortMode = 'alphabetical';\ngrid.sorting = { categories: { Transform: { sortMode: 'declaration' } } };",
  ),
  async render(target, values) {
    const own = String(values['own']);
    await renderPropertyGrid(target, {
      toolbar: true,
      sortMode: values['mode'] as 'alphabetical' | 'declaration',
      sorting:
        own === 'none'
          ? {}
          : {
              categories: {
                Transform: {
                  sortMode: own as 'declaration' | 'order' | 'alphabetical',
                },
              },
            },
      descriptors: [
        { key: 'x', category: 'Transform', order: 2 },
        { key: 'y', category: 'Transform', order: 3 },
        { key: 'angle', category: 'Transform', order: 1 },
        { key: 'shine', category: 'Material' },
        { key: 'color', category: 'Material' },
      ],
      value: { x: 1, y: 2, angle: 3, shine: 4, color: 'red' },
    });
  },
};

export default example;
