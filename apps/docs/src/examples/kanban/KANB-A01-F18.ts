import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A01-F18',
  title: 'Collapsible columns',
  description: 'Fold a column into a narrow rail with its title and count.',
  expectedBehavior:
    'Done starts collapsed. Its button opens it; the other headers collapse their column.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'collapsible',
      type: 'boolean',
      description: 'Adds the collapse button.',
    },
    {
      kind: 'Property',
      name: 'columns[].collapsed',
      type: 'boolean',
      description: 'Starts collapsed.',
    },
    {
      kind: 'Property',
      name: 'collapsedWidth',
      type: 'number',
      description: 'Width of the rail.',
    },
    {
      kind: 'Method',
      name: 'collapseColumn(id), expandColumn(id)',
      type: 'void',
      description: 'Same as the button.',
    },
    {
      kind: 'Event',
      name: 'war-column-toggle',
      type: '{ columnId, collapsed }',
      description: 'Cancelable.',
    },
  ],
  sources: workSources(
    "board.collapsible = true;\nboard.collapsedWidth = 56;\nboard.collapseColumn('done');",
  ),
  render(target) {
    createWorkBoard(target, {
      collapsible: true,
      collapsedWidth: 56,
      collapsedColumnIds: ['done'],
    });
  },
} satisfies Example;
