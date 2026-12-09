import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a14-f09.js';
import code from './_element/a14-f09.ts?raw';

export default {
  featureId: 'GRID-A14-F09',
  title: 'Select and combo editor',
  description:
    'A select editor offers fixed choices; the other columns show the text area, checkbox, number and date editors, under grouped headers.',
  expectedBehavior:
    'Double-click State and pick a choice, then press Enter. In Notes, Shift+Enter adds a line.',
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
