import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/ug-315.js';
import code from './_element/ug-315.ts?raw';

export default {
  featureId: 'GRID-UG-315-F01',
  title: 'Cascading editor options',
  description: 'The choices of a select depend on the row.',
  expectedBehavior:
    'Double click a City: only the cities of that country are offered.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'columns[].editorOptions',
      description: 'A list, or a function of the row.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
