import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A02-F04',
  title: 'Order of properties and categories',
  description:
    'order places the rows, categoryOrder places the headings and sortMode picks how rows are sorted.',
  expectedBehavior:
    'Lower numbers come first and rows without one go last. Categories that are not listed follow by alphabet. The focused row keeps the focus.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'sortMode',
      type: 'select',
      default: 'order',
      options: ['order', 'alphabetical', 'declaration'].map((value) => ({
        value,
        label: value,
      })),
    },
    { name: 'order', label: "order of 'name'", type: 'number', default: -1 },
    { name: 'last', label: 'Advanced last', type: 'checkbox', default: true },
  ],
  sources: propertyGridSources(
    "grid.descriptors = [\n  { key: 'timeout', category: 'Advanced' },\n  { key: 'name', category: 'General', order: -1 },\n];\ngrid.categoryOrder = ['General', 'Advanced'];\ngrid.sortMode = 'order';",
  ),
  async render(target, values) {
    await renderPropertyGrid(target, {
      descriptors: [
        { key: 'retries', category: 'Advanced', order: 2 },
        { key: 'timeout', category: 'Advanced' },
        { key: 'title', category: 'General', order: 1 },
        { key: 'name', category: 'General', order: Number(values['order']) },
        { key: 'alias', category: 'General' },
        { key: 'proxy', category: 'Network' },
      ],
      sortMode: values['mode'] as 'order' | 'alphabetical' | 'declaration',
      categoryOrder: values['last']
        ? { General: 1, Network: 2, Advanced: 3 }
        : [],
      value: {
        retries: 3,
        timeout: 30,
        title: 'Service',
        name: 'api',
        alias: 'gateway',
        proxy: 'none',
      },
    });
  },
};

export default example;
