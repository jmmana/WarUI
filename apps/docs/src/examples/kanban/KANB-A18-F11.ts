import { createApiDemo, apiSources } from '../../lib/kanban-api-demo.js';
import { check } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A18-F11',
  title: 'Change the columns',
  description: 'beforeColumnChange and columnChanged with a changeKind.',
  expectedBehavior:
    'Removing Done is vetoed with the rule on; a column with cards needs relocateTo.',
  status: 'experimental',
  controls: [check('protect', 'Protect columns from removal', true)],
  api: [
    {
      kind: 'Event',
      name: 'beforeColumnChange / columnChanged',
      type: '{ changeKind }',
      default: '-',
      description: 'add, rename, move, collapse, expand or remove.',
    },
    {
      kind: 'Method',
      name: 'addColumn / renameColumn / moveColumn / removeColumn / collapseColumn',
      type: 'Promise<KanbanActionResult>',
      default: '-',
      description: 'From code.',
    },
  ],
  sources: apiSources(
    "await api.removeColumn('done', { relocateTo: 'todo' });",
  ),
  render(target, values) {
    const demo = createApiDemo(target, { editable: true, collapsible: true });
    demo.watch('columnChanged columnChangeCancelled');
    void demo.api.then((api) =>
      api.on('beforeColumnChange', (event) => {
        if (values.protect !== false && event.detail['changeKind'] === 'remove')
          event.preventDefault('protected');
      }),
    );
    demo.addButton('Add column', (api) =>
      api.addColumn({
        id: `col-${demo.board.columns.length}`,
        title: 'Review',
      }),
    );
    demo.addButton('Collapse first', (api) =>
      api.collapseColumn(demo.board.columns[0]!.id),
    );
    demo.addButton('Remove last', (api) =>
      api.removeColumn(demo.board.columns.at(-1)!.id, {
        relocateTo: demo.board.columns[0]!.id,
      }),
    );
  },
} satisfies Example;
