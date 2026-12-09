import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a23-f12.js';
import code from './_element/a23-f12.ts?raw';

export default {
  featureId: 'GRID-A23-F12',
  title: 'Configurable live region announcer',
  description:
    'Send your own messages through the grid live region, with the politeness and debounce you choose.',
  expectedBehavior:
    'Press Save: after the debounce the live region says Grid: Saved. Messages sent in quick succession keep only the last one.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'access.announcer',
      description: 'politeness, debounce and format of the live region.',
    },
    {
      kind: 'Method',
      name: 'announceMessage(text)',
      description: 'Speaks a message.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
