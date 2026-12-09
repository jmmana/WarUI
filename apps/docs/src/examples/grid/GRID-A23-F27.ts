import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a23-f27.js';
import code from './_element/a23-f27.ts?raw';

export default {
  featureId: 'GRID-A23-F27',
  title: 'Keyboard shortcut help',
  description:
    'Press ? or F1 in the grid to open the list of keyboard shortcuts, with your own rows added.',
  expectedBehavior:
    'Focus a cell and press ?: a dialog lists the keys, Tab stays on the Close button and Escape returns the focus to the cell.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'access.shortcutHelp',
      description: 'true or { extra } with your own rows.',
    },
    {
      kind: 'Method',
      name: 'showShortcuts()',
      description: 'Opens the list from code.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
