import { moveRowsById, attachRowDrag } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';

const source =
  "const { grid, demo } = mountPageDemo(target, { rows: pageRows.slice(0, 12) });\nconst log = demo.log('Server log');\nlet accept = true;\ndemo.toggle('Server accepts', true, (on) => (accept = on));\nattachRowDrag(demo.view.gridElement, {\n  onDrop: ({ rowIds, targetId, position }) => {\n    if (!targetId) return;\n    log.add(`PATCH order: ${rowIds.join(', ')} ${position} ${targetId}`);\n    setTimeout(() => {\n      if (!accept) return log.add('rejected, order unchanged');\n      grid.setRows(moveRowsById(grid.getVisibleRows(), (row) => row.id, rowIds, targetId, position));\n      log.add('saved');\n    }, 300);\n  },\n});";

export default {
  featureId: 'GRID-A19-F20',
  title: 'Unmanaged drag with server persistence',
  description:
    'Emits drag events with source and target information without changing the order, so the application decides and persists the result. This fits server-driven ordering and optimistic updates with rollback.',
  expectedBehavior:
    'A drop sends a request; the order changes only after the simulated server accepts it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'attachRowDrag',
      description: 'onDrop reports the move',
    },
    {
      kind: 'Option',
      name: 'the application decides what changes.',
      description: '',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const { grid, demo } = mountPageDemo(target, {
      rows: pageRows.slice(0, 12),
    });
    const log = demo.log('Server log');
    let accept = true;
    demo.toggle('Server accepts', true, (on) => (accept = on));
    attachRowDrag(demo.view.gridElement, {
      onDrop: ({ rowIds, targetId, position }) => {
        if (!targetId) return;
        log.add(`PATCH order: ${rowIds.join(', ')} ${position} ${targetId}`);
        setTimeout(() => {
          if (!accept) return log.add('rejected, order unchanged');
          grid.setRows(
            moveRowsById(
              grid.getVisibleRows(),
              (row) => row.id,
              rowIds,
              targetId,
              position,
            ),
          );
          log.add('saved');
        }, 300);
      },
    });
  },
} satisfies Example;
