import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a18-f01.js';
import code from './_element/a18-f01.ts?raw';

export default {
  featureId: 'GRID-A18-F01',
  title: 'Pivot mode toggle',
  description:
    'Switch 600 orders between flat rows and revenue by region, country and year.',
  expectedBehavior:
    'Pivot mode shows one row per region, a column per year and a grand total. Open a region to see its countries. Unchecked, the flat rows return.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'pivot',
      type: 'WarGridPivotOptions',
      description:
        'rows, columns, values, expandedDepth and grandTotal. The code loads on demand.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
