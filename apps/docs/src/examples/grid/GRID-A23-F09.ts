import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a23-f09.js';
import code from './_element/a23-f09.ts?raw';

export default {
  featureId: 'GRID-A23-F09',
  title: 'Filter result announcements',
  description:
    'After a filter the grid speaks how many rows are left, in the language of the grid.',
  expectedBehavior:
    'Type in the filter box under Name: a polite live region announces the number of rows shown; clearing it announces the new count.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'announce',
      description: 'Polite live region for sort order and row count.',
    },
    {
      kind: 'Property',
      name: 'filterable',
      description: 'Shows a filter box under each header.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
