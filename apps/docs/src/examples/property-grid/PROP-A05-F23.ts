import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F23',
  title: 'Order with several objects',
  description:
    'With several objects the grid shows the common properties; sorting.declarationOrder says whose order of keys counts.',
  expectedBehavior:
    'Only common properties show. The declared order follows the chosen object; alphabetical order does not change with it.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'source',
      label: 'sorting.declarationOrder',
      type: 'select',
      default: 'first',
      options: [
        { value: 'first', label: 'first' },
        { value: 'second', label: 'second' },
        { value: 'union', label: 'union' },
      ],
    },
    {
      name: 'mode',
      label: 'sortMode',
      type: 'select',
      default: 'declaration',
      options: [
        { value: 'declaration', label: 'declaration' },
        { value: 'alphabetical', label: 'alphabetical' },
      ],
    },
  ],
  sources: propertyGridSources(
    'grid.targets = [button, link];\ngrid.sorting = { declarationOrder: 1 };',
  ),
  async render(target, values) {
    const source = String(values['source']);
    await renderPropertyGrid(target, {
      sortMode: values['mode'] as 'declaration' | 'alphabetical',
      sorting: {
        declarationOrder:
          source === 'second' ? 1 : (source as 'first' | 'union'),
      },
      targets: [
        { width: 1, height: 2, color: 'red', rounded: true },
        { color: 'blue', width: 3, height: 4 },
      ],
    });
  },
};

export default example;
