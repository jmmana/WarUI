import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a23-f13.js';
import code from './_element/a23-f13.ts?raw';

export default {
  featureId: 'GRID-A23-F13',
  title: 'Cell edit mode and interactive cell content',
  description:
    'Enter or F2 opens the editor of a cell; Escape closes it and returns the focus to the cell, so the keyboard never gets lost.',
  expectedBehavior:
    'Focus a Name cell and press Enter: an input opens with the focus in it. Press Escape: the input closes and the same cell has the focus.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'columns[].editable',
      description: 'Makes the cells of a column editable.',
    },
    {
      kind: 'Property',
      name: 'access',
      description: 'Keyboard model options.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
