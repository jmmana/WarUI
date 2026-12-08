import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f04.js';
import code from './_element/a22-f04.ts?raw';

export default {
  featureId: 'GRID-A22-F04',
  title: 'Per-row extensible context menu',
  description:
    'The items can depend on the row and cell the menu was opened on.',
  expectedBehavior: 'Rows with quantity 0 offer Restock.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'contextMenu',
      description: 'Receives rowId, columnId, value and row.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
