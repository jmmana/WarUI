import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a23-f18.js';
import code from './_element/a23-f18.ts?raw';

export default {
  featureId: 'GRID-A23-F18',
  title: 'High-contrast theme',
  description:
    'The high-contrast theme uses thick outlines, underlined sort and 7:1 text colors.',
  expectedBehavior:
    'The grid shows heavy borders, selected rows with an outline and the sorted header underlined.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'theme',
      description: 'high-contrast selects the theme.',
    },
    {
      kind: 'Property',
      name: 'access.highContrast',
      description: 'Injects the theme rules. On by default.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
