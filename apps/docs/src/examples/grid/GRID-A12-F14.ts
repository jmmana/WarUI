import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a12-f14.js';
import code from './_element/a12-f14.ts?raw';

export default {
  featureId: 'GRID-A12-F14',
  title: 'Formula-injection guard on copy',
  description: 'Copied text that looks like a formula is quoted.',
  expectedBehavior:
    'Select the first two products, copy and paste into a text editor: each formula starts with a quote.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'spreadsheet',
      description:
        'fill, cut, selectAll, fillHandle, formulaGuard, aggregates.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
