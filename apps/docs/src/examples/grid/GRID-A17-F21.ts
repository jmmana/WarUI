import type { Example } from '../../lib/examples.js';
import { mountTreeDemo } from './_demo/tree-demo.js';

const source =
  "import { mountTreeDemo } from './_demo/tree-demo.js';\n\n    const { kit, demo } = mountTreeDemo(target, {\n      view: {\n        rowAttributes: (line) =>\n          line.kind === 'detail'\n            ? {}\n            : { 'aria-level': line.level, 'aria-setsize': line.setsize, 'aria-posinset': line.posinset, 'aria-expanded': line.expandable ? String(line.expanded) : undefined, draggable: 'true' },\n      },\n    });\n    const log = demo.log('Moves');\n    let veto = false;\n    kit.on('rowDropping', (event) => {\n      if (veto) event.preventDefault();\n    });\n    kit.on('rowDropped', (e) => log.add(`${e.rowId} moved under ${e.parentId ?? 'the root'}`));\n    demo.toggle('Veto moves', false, (on) => (veto = on));\n    const body = demo.view.gridElement;\n    const rowOf = (event: Event) => (event.target as Element).closest<HTMLElement>('[data-row-id]');\n    let dragged: string | undefined;\n    body.addEventListener('dragstart', (event) => {\n      dragged = rowOf(event)?.dataset.rowId;\n      event.dataTransfer?.setData('text/plain', dragged ?? '');\n    });\n    body.addEventListener('dragover', (event) => {\n      const over = rowOf(event)?.dataset.rowId;\n      if (dragged && over && kit.canMove(dragged, over)) event.preventDefault();\n    });\n    body.addEventListener('drop', (event) => {\n      event.preventDefault();\n      const over = rowOf(event)?.dataset.rowId;\n      if (dragged && over) kit.moveRow(dragged, over);\n      dragged = undefined;\n    });\n    body.addEventListener(\n      'keydown',\n      (event) => {\n        const active = demo.view.getActiveCell();\n        if (!event.ctrlKey || !event.shiftKey || !active || !event.key.startsWith('Arrow')) return;\n        event.preventDefault();\n        event.stopImmediatePropagation();\n        if (kit.moveByKey(active.rowId, event.key)) demo.view.focusRow(active.rowId, active.columnId);\n      },\n      true,\n    );";

export default {
  featureId: 'GRID-A17-F21',
  title: 'Row drag reparenting (candidate)',
  description:
    'Users can drag rows to reorder them among siblings or drop them onto another node to make it the new parent. Drop indicators show the target, and keyboard alternatives are provided. Moves are validated to prevent cycles, and a cancellable event lets the application persist the change.',
  expectedBehavior:
    'Drag a row onto another to make it a child, or press Ctrl+Shift with the arrow keys. A node can never move inside itself.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'rowDragReparent',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'onRowDragMove',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'onRowDropping (cancellable)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'onRowDropped',
      description: 'Specified surface; shown here with the headless kit.',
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
    const { kit, demo } = mountTreeDemo(target, {
      view: {
        rowAttributes: (line) =>
          line.kind === 'detail'
            ? {}
            : {
                'aria-level': line.level,
                'aria-setsize': line.setsize,
                'aria-posinset': line.posinset,
                'aria-expanded': line.expandable
                  ? String(line.expanded)
                  : undefined,
                draggable: 'true',
              },
      },
    });
    const log = demo.log('Moves');
    let veto = false;
    kit.on('rowDropping', (event) => {
      if (veto) event.preventDefault();
    });
    kit.on('rowDropped', (e) =>
      log.add(`${e.rowId} moved under ${e.parentId ?? 'the root'}`),
    );
    demo.toggle('Veto moves', false, (on) => (veto = on));
    const body = demo.view.gridElement;
    const rowOf = (event: Event) =>
      (event.target as Element).closest<HTMLElement>('[data-row-id]');
    let dragged: string | undefined;
    body.addEventListener('dragstart', (event) => {
      dragged = rowOf(event)?.dataset.rowId;
      event.dataTransfer?.setData('text/plain', dragged ?? '');
    });
    body.addEventListener('dragover', (event) => {
      const over = rowOf(event)?.dataset.rowId;
      if (dragged && over && kit.canMove(dragged, over)) event.preventDefault();
    });
    body.addEventListener('drop', (event) => {
      event.preventDefault();
      const over = rowOf(event)?.dataset.rowId;
      if (dragged && over) kit.moveRow(dragged, over);
      dragged = undefined;
    });
    body.addEventListener(
      'keydown',
      (event) => {
        const active = demo.view.getActiveCell();
        if (
          !event.ctrlKey ||
          !event.shiftKey ||
          !active ||
          !event.key.startsWith('Arrow')
        )
          return;
        event.preventDefault();
        event.stopImmediatePropagation();
        if (kit.moveByKey(active.rowId, event.key))
          demo.view.focusRow(active.rowId, active.columnId);
      },
      true,
    );
  },
} satisfies Example;
