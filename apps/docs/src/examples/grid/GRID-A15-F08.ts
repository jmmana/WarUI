import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a15-f08.js';
import code from './_element/a15-f08.ts?raw';

export default {
  featureId: 'GRID-A15-F08',
  title: 'Validation summary panel with navigation',
  description:
    'A list of every issue under the grid. Choosing one focuses its cell.',
  expectedBehavior:
    'Press Validate, then choose an issue: the grid scrolls to the cell and focuses it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'validation.summary',
      description: 'Shows the panel.',
    },
    {
      kind: 'Method',
      name: 'validationApi.validate',
      description: 'Checks every row.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
