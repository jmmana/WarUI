import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f08.js';
import code from './_element/a22-f08.ts?raw';

export default {
  featureId: 'GRID-A22-F08',
  title: 'Toolbar quick search',
  description: 'A search box bound to the quick filter.',
  expectedBehavior:
    'Typing keeps the rows where any cell contains the text; the status bar counts them.',
  status: 'experimental',
  controls: [],
  api: [
    { kind: 'Property', name: 'toolbar.search', description: 'Adds the box.' },
    {
      kind: 'Property',
      name: 'quickFilter',
      description: 'The same filter from code.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
