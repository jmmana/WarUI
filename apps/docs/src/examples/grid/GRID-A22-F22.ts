import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f22.js';
import code from './_element/a22-f22.ts?raw';

export default {
  featureId: 'GRID-A22-F22',
  title: 'Custom commands and keyboard shortcuts',
  description:
    'A command is written once and works from the context menu, the toolbar, the palette and its shortcut.',
  expectedBehavior:
    'Duplicate row and Mark won act on the row of the active cell from every surface. Without an active cell they are disabled everywhere.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'commands',
      description:
        'id, label, category, shortcut, isEnabled, run and allowInEditor.',
    },
    {
      kind: 'Method',
      name: 'registerCommand',
      description: 'Adds a command later.',
    },
    {
      kind: 'Method',
      name: 'unregisterCommand',
      description: 'Removes it.',
    },
    {
      kind: 'Method',
      name: 'executeCommand',
      description: 'Runs a command by id.',
    },
    {
      kind: 'Property',
      name: 'PopupMenuItem.command',
      description:
        'A menu item that takes the label, shortcut and state of a command.',
    },
    {
      kind: 'Property',
      name: 'toolbar.items[].command',
      description: 'A toolbar button for a command.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
