import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F15',
  title: 'Properties without a category',
  description:
    'sorting.uncategorized says where they go; defaultCategory names their group.',
  expectedBehavior:
    'By default they go last under Misc. The flat choices show them without a heading.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'where',
      label: 'sorting.uncategorized',
      type: 'select',
      default: 'last',
      options: [
        { value: 'last', label: 'last' },
        { value: 'first', label: 'first' },
        { value: 'flatTop', label: 'flatTop' },
        { value: 'flatBottom', label: 'flatBottom' },
      ],
    },
    { name: 'label', label: 'defaultCategory', type: 'text', default: 'Misc' },
  ],
  sources: propertyGridSources(
    "grid.defaultCategory = 'Other';\ngrid.sorting = { uncategorized: 'flatTop' };",
  ),
  async render(target, values) {
    await renderPropertyGrid(target, {
      defaultCategory: String(values['label']),
      sorting: {
        uncategorized: values['where'] as
          'first' | 'last' | 'flatTop' | 'flatBottom',
      },
      descriptors: [
        { key: 'name' },
        { key: 'width', category: 'Size' },
        { key: 'id' },
        { key: 'color', category: 'Look' },
        { key: 'alias', category: ' ' },
      ],
      value: { name: 'a', width: 1, id: 2, color: 'red', alias: 'b' },
    });
  },
};

export default example;
