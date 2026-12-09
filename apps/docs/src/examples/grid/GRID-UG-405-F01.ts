import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/ug-405.js';
import code from './_element/ug-405.ts?raw';

export default {
  featureId: 'GRID-UG-405-F01',
  title: 'Export all rows of a paged source',
  description: 'The export asks the server for every row.',
  expectedBehavior:
    'The grid shows one page of 3 offices; Export writes a CSV with all 40.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'exportData(format, { loadRows })',
      description: 'Fetches the rows to write.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
