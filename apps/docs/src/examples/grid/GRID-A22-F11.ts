import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f11.js';
import code from './_element/a22-f11.ts?raw';

export default {
  featureId: 'GRID-A22-F11',
  title: 'Toolbar column chooser',
  description: 'Show and hide columns from the toolbar.',
  expectedBehavior:
    'The Columns button lists every column with its state; the last visible one cannot be hidden.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'toolbar.columns',
      description: 'Adds the chooser.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
