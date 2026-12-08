import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a15-f07.js';
import code from './_element/a15-f07.ts?raw';

export default {
  featureId: 'GRID-A15-F07',
  title: 'Grid-level validators',
  description: 'Checks across all rows, such as unique values.',
  expectedBehavior: 'Giving two rows the same SKU marks both of them.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'validation.gridValidators',
      description: 'Receive every row and return issues.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
