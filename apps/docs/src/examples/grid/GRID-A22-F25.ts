import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f25.js';
import code from './_element/a22-f25.ts?raw';

export default {
  featureId: 'GRID-A22-F25',
  title: 'Persisting chrome state',
  description:
    'Density, the sidebar and recent commands are kept in a storage and restored on load.',
  expectedBehavior:
    'Changing the density, opening or resizing a panel or running a command updates the state shown. It is written under the key after a short pause and comes back after a reload.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'persistence',
      description: 'key, storage (local, session or your own) and include.',
    },
    {
      kind: 'Method',
      name: 'getChromeState',
      description: 'The versioned state.',
    },
    {
      kind: 'Method',
      name: 'applyChromeState',
      description: 'Applies the keys it is given.',
    },
    {
      kind: 'Event',
      name: 'war-chrome-state-change',
      description: 'The new state.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
