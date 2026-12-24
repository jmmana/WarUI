import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F17',
  title: 'Order during a search',
  description:
    'A search removes rows and leaves the order of the others, and of the headings, as it was.',
  expectedBehavior:
    'Clearing the search brings every row back in the same order, with categories closed or open as before.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'sortMode',
      type: 'select',
      default: 'order',
      options: [
        { value: 'order', label: 'order' },
        { value: 'alphabetical', label: 'alphabetical' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.toolbar = true;\ngrid.sorting = { categoryMode: 'firstAppearance' };\ngrid.search = 't';",
  ),
  async render(target, values) {
    await renderPropertyGrid(target, {
      toolbar: true,
      sortMode: values['mode'] as 'order' | 'alphabetical',
      sorting: { categoryMode: 'firstAppearance' },
      descriptors: [
        { key: 'timeout', category: 'Network' },
        { key: 'title', category: 'General' },
        { key: 'port', category: 'Network' },
        { key: 'alias', category: 'General' },
      ],
      value: { timeout: 30, title: 'a', port: 80, alias: 'b' },
    });
  },
};

export default example;
