import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A01-F26',
  title: 'Save and restore the layout',
  description:
    'Widths, collapsed and pinned columns, density and scroll as JSON.',
  expectedBehavior:
    'Resize or collapse a column: the line shows the new JSON. Restore brings back the saved one.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'getLayoutState(), setLayoutState(state)',
      type: 'KanbanLayoutState',
      description: 'Unknown column ids are skipped with a warning.',
    },
    {
      kind: 'Property',
      name: 'layoutStateVersion',
      type: 'number',
      description: 'Version of the JSON.',
    },
    {
      kind: 'Event',
      name: 'war-layout-state-change',
      type: '{ state }',
      description: 'After 250ms of quiet.',
    },
  ],
  sources: workSources(
    'const saved = JSON.stringify(board.getLayoutState());\nboard.setLayoutState(saved);',
  ),
  render(target) {
    const board = createWorkBoard(target, {
      resizableColumns: true,
      collapsible: true,
    });
    let saved = '';
    const button = target.ownerDocument.createElement('button');
    button.type = 'button';
    button.textContent = 'Save or restore';
    button.addEventListener('click', () => {
      if (saved) board.setLayoutState(saved);
      saved = saved ? '' : JSON.stringify(board.getLayoutState());
    });
    target.prepend(button);
    const log = createLog(target);
    board.addEventListener('war-layout-state-change', (event) =>
      log(
        JSON.stringify((event as CustomEvent<{ state: unknown }>).detail.state),
      ),
    );
  },
} satisfies Example;
