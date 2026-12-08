import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a15-f04.js';
import code from './_element/a15-f04.ts?raw';

export default {
  featureId: 'GRID-A15-F04',
  title: 'Validation triggers and severity levels',
  description:
    'Run validation on edit, on load or only when asked, with errors that block and warnings that only mark.',
  expectedBehavior:
    'Rows load already marked. A quantity of 0 is an error; a price over 80 is a warning.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'validation.trigger',
      description: "'edit', 'load' or 'manual'.",
    },
    {
      kind: 'Property',
      name: 'validation.warnings',
      description: 'Validators whose messages never block.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
