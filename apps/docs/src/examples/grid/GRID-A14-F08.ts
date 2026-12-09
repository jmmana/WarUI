import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a14-f08.js';
import code from './_element/a14-f08.ts?raw';

export default {
  featureId: 'GRID-A14-F08',
  title: 'Textarea Editor',
  description:
    'The textarea editor opens over the cell; the other columns show the select, checkbox, number and date editors, under grouped headers.',
  expectedBehavior:
    'Double-click Notes: Shift+Enter adds a line and Enter commits. Double-click State to pick a choice.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'columns[].editor',
      description: 'text, number, date, select, checkbox or textarea.',
    },
    {
      kind: 'Property',
      name: 'columns[].group',
      description: 'Header shown over adjacent columns with the same name.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
