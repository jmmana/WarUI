import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a04-f24.js';
import code from './_element/a04-f24.ts?raw';

export default {
  featureId: 'GRID-A04-F24',
  title: 'Reconnect with resume and gap recovery',
  description:
    'Pushes carry a sequence number; a jump in the numbers makes the grid load again, and a reconnect can resume from the last one.',
  expectedBehavior:
    'Press Drop 3 pushes: the next push has a number three higher, and the grid reloads the rows. Press Repeat: a push already applied is ignored.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'serverData.subscribe(push, resume)',
      description:
        'resume.lastSeq() tells where to continue after a reconnect.',
    },
    {
      kind: 'Type',
      name: 'WarGridServerChange.seq',
      description: 'Sequence number of a push.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
