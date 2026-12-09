import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a15-f10.js';
import code from './_element/a15-f10.ts?raw';

export default {
  featureId: 'GRID-A15-F10',
  title: 'Schema-based validation (JSON Schema)',
  description:
    'The grid takes its rules from the same JSON Schema as the server.',
  expectedBehavior:
    'Editing the schema and pressing Apply changes the rules. Unsupported keywords are listed.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'validationFromJsonSchema',
      description: 'Turns a schema into rules, validators and row validators.',
    },
    {
      kind: 'Property',
      name: 'strict',
      description: 'Throws on unsupported keywords.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
