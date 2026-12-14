import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a23-f03.js';
import code from './_element/a23-f03.ts?raw';

export default {
  featureId: 'GRID-A23-F03',
  title: 'Roving tabindex keyboard navigation',
  description:
    'The grid is one tab stop; arrows move between cells and can wrap to the next row.',
  expectedBehavior:
    'Press Tab once to enter, then use the arrow keys. At the end of a row the right arrow continues on the next row. Shift+Tab leaves the grid.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'access.wrapNavigation',
      description:
        'Arrow keys continue on the next or previous row at a row end.',
    },
    {
      kind: 'Method',
      name: 'focusCell(row, col)',
      description: 'Moves the focus to a cell; row -1 is the header.',
    },
    {
      kind: 'Method',
      name: 'getFocusedCell()',
      description: 'The row and column index of the focus.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
