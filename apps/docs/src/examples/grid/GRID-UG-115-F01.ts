import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/ug-115.js';
import code from './_element/ug-115.ts?raw';

export default {
  featureId: 'GRID-UG-115-F01',
  title: 'Rule-driven header classes',
  description: 'A header gets a class from a rule over the shown rows.',
  expectedBehavior:
    'The Staff header is highlighted because the shown rows add up to more than 40.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'columns[].headerClass',
      description: 'A class name, or a function of the shown rows.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
