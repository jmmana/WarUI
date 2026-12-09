import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a23-f02.js';
import code from './_element/a23-f02.ts?raw';

export default {
  featureId: 'GRID-A23-F02',
  title: 'Accessible name, description and caption',
  description:
    'A visible caption names the grid and a hidden description explains it.',
  expectedBehavior:
    'The grid is announced as Open invoices, followed by its description.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'caption',
      description: 'Visible title; the accessible name when there is no label.',
    },
    {
      kind: 'Property',
      name: 'description',
      description: 'Read with the name through aria-describedby.',
    },
    {
      kind: 'Property',
      name: 'label',
      description: 'Accessible name when no caption is wanted.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
