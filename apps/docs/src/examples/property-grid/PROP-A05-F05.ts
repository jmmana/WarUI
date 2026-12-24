import type { Example } from '../../lib/examples.js';
import {
  renderPropertyGrid,
  propertyGridSources,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F05',
  title: 'Explicit order of properties',
  description:
    'order places a row; sorting.unorderedPlacement says where the rows without it go.',
  expectedBehavior:
    'Rows with order go from low to high, negative and fractional numbers included. The rest go last, first, or stay where declared.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'placement',
      label: 'unorderedPlacement',
      type: 'select',
      default: 'end',
      options: [
        { value: 'end', label: 'end' },
        { value: 'start', label: 'start' },
        { value: 'byDeclaration', label: 'byDeclaration' },
      ],
    },
    { name: 'order', label: "order of 'name'", type: 'number', default: 1 },
  ],
  sources: propertyGridSources(
    "grid.descriptors = [{ key: 'title' }, { key: 'name', order: 1 }];\ngrid.sorting = { unorderedPlacement: 'start' };",
  ),
  async render(target, values) {
    await renderPropertyGrid(target, {
      sorting: {
        unorderedPlacement: values['placement'] as
          'end' | 'start' | 'byDeclaration',
      },
      descriptors: [
        { key: 'timeout', order: 10 },
        { key: 'title' },
        { key: 'name', order: Number(values['order']) },
        { key: 'alias' },
        { key: 'id', order: 2 },
        { key: 'retries', order: 5.5 },
      ],
      value: {
        timeout: 30,
        title: 'a',
        name: 'b',
        alias: 'c',
        id: 7,
        retries: 3,
      },
    });
  },
};

export default example;
