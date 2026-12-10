import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a23-f04.js';
import code from './_element/a23-f04.ts?raw';

export default {
  featureId: 'GRID-A23-F04',
  title: 'Focus not obscured',
  description:
    'The focused cell is kept clear of the sticky header and the edges while you move with the keyboard.',
  expectedBehavior:
    'Press ArrowDown past the visible rows: the focused cell scrolls into view with a margin and the header never covers it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'access.scrollPaddingForFocus',
      description: 'Pixels kept free around the focused cell.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
