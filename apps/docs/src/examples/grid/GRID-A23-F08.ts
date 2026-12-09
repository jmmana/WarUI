import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a23-f08.js';
import code from './_element/a23-f08.ts?raw';

export default {
  featureId: 'GRID-A23-F08',
  title: 'Sortable headers with aria-sort and sort announcements',
  description:
    'Headers carry aria-sort and the grid speaks sort and filter changes.',
  expectedBehavior:
    'Sorting by name announces Sorted by Name, ascending. Filtering announces the rows shown.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'announce',
      description: 'Polite live region for sort order and row count.',
    },
    {
      kind: 'Property',
      name: 'localeText',
      description: 'Overrides the announced texts.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
