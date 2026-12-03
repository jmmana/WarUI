import { createKanban, kanbanSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A01-F02',
  title: 'Set fixed column widths',
  description: 'Size all columns to the same pixel width.',
  expectedBehavior:
    'Changing the width resizes every column. The board scrolls horizontally when it runs out of room.',
  status: 'experimental',
  controls: [
    {
      name: 'width',
      label: 'Column width (px)',
      type: 'number',
      default: 280,
      min: 160,
      max: 480,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'columnWidth',
      type: 'number',
      description:
        'Fixed column width in pixels. Invalid values resolve to 272.',
    },
    {
      kind: 'Property',
      name: 'columnWidthMode',
      type: '"fixed" | "fluid"',
      description: 'Fixed mode uses the configured pixel width.',
    },
    {
      kind: 'Event',
      name: 'war-layout-change',
      description:
        'Fires with reason columnWidth or columnWidthMode after a change.',
    },
  ],
  sources: kanbanSources(
    'board.columnWidthMode = "fixed";\nboard.columnWidth = 280;',
  ),
  render(target, values) {
    const board = createKanban(target);
    board.columns = [
      ...board.columns,
      { id: 'review', title: 'Review' },
      { id: 'qa', title: 'QA' },
    ];
    board.columnWidth = Number(values.width);
  },
} satisfies Example;
