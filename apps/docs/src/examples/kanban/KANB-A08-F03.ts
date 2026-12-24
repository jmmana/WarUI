import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A08-F03',
  title: 'Block moves over a work-in-progress limit',
  description: 'A column can warn about its limit or refuse new cards.',
  expectedBehavior:
    'In Progress allows 3 cards. In block mode a fourth card is refused and announced; in warn mode it lands and the column is marked.',
  status: 'experimental',
  controls: [
    {
      name: 'mode',
      label: 'At the limit',
      type: 'select',
      default: 'block',
      options: [
        { value: 'block', label: 'Block' },
        { value: 'warn', label: 'Warn' },
      ],
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'columns[].limit',
      type: 'number',
      description: 'Most cards the column should hold.',
    },
    {
      kind: 'Property',
      name: 'wipMode',
      type: '"warn" | "block"',
      description: 'What happens past the limit; warn by default.',
    },
    {
      kind: 'Event',
      name: 'war-change-rejected',
      type: 'CustomEvent',
      description: 'A move or new card was refused.',
    },
  ],
  sources: workSources(
    'board.wipMode = "block";\nboard.columns = board.columns.map((column) => column.id === "doing" ? { ...column, limit: 3 } : column);\nboard.reorderable = true;',
  ),
  render(target, values) {
    const board = createWorkBoard(target, {
      reorderable: true,
      editable: true,
      wipMode: values.mode === 'warn' ? 'warn' : 'block',
    });
    board.columns = board.columns.map((column) =>
      column.id === 'doing' ? { ...column, limit: 3 } : column,
    );
    const log = createLog(target);
    board.addEventListener('war-change-rejected', () =>
      log('The limit of In Progress blocked the change'),
    );
  },
} satisfies Example;
