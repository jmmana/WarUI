import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f15.js';
import code from './_element/a22-f15.ts?raw';

export default {
  featureId: 'GRID-A22-F15',
  title: 'Filters tool panel',
  description:
    'A sidebar panel lists a filter for every column and marks the active ones.',
  expectedBehavior:
    'Each section filters its column and stays in step with the filter row under the headers. Clear all filters empties the model and the status bar counts every row again.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'sideBar.panels',
      description: 'Include filters.',
    },
    {
      kind: 'Property',
      name: 'sideBar.filtersPanel',
      description: 'suppressSearch, showActiveOnly and expandActive.',
    },
    {
      kind: 'Property',
      name: 'filterModel',
      description: 'Filter text per column id.',
    },
    {
      kind: 'Event',
      name: 'war-filter-change',
      description: 'The model changed.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
