import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f07.js';
import code from './_element/a22-f07.ts?raw';

export default {
  featureId: 'GRID-A22-F07',
  title: 'Configurable toolbar layout',
  description: 'Choose which controls the toolbar above the grid has.',
  expectedBehavior: 'The toolbar shows search, density and the column chooser.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'toolbar',
      description: 'search, density, columns and items.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
