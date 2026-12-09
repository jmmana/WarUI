import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f17.js';
import code from './_element/a22-f17.ts?raw';

export default {
  featureId: 'GRID-A22-F17',
  title: 'Custom tool panels',
  description:
    'Your own panels sit beside the built-in ones and use the public properties of the grid.',
  expectedBehavior:
    'Saved views stores the filters, the sorting and the hidden columns under a name; choosing a view applies it again.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Type',
      name: 'WarGridToolPanel',
      description: 'id, label, icon, render, onOpen, onClose and destroy.',
    },
    {
      kind: 'Method',
      name: 'refreshToolPanel',
      description: 'Draws an open panel again.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
