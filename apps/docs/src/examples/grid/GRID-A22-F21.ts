import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f21.js';
import code from './_element/a22-f21.ts?raw';

export default {
  featureId: 'GRID-A22-F21',
  title: 'Command palette',
  description:
    'Ctrl+K (Cmd+K on macOS) searches every grid command: columns, sorting, filters, density, panels and export.',
  expectedBehavior:
    'The palette opens over the grid. Typing ranks the commands with gaps allowed (hd st finds Hide Status), recent ones come first, Enter runs the command and Escape returns focus.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'commandPalette',
      description: 'true, or shortcut, maxResults, recentCount and global.',
    },
    {
      kind: 'Method',
      name: 'openCommandPalette',
      description: 'Opens the palette.',
    },
    {
      kind: 'Event',
      name: 'war-command-execute',
      description: 'id, args and source.',
    },
    {
      kind: 'Constant',
      name: 'builtInCommandIds',
      description: 'Ids of the built-in commands.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
