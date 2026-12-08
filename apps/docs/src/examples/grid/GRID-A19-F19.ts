import { createKeyboardRowMover } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';

const source =
  "const { grid, demo } = mountPageDemo(target, { rows: pageRows.slice(0, 12), view: { selection: 'none' } });\nconst said = demo.output('Announcement', 'Focus a row and press Space');\nconst mover = createKeyboardRowMover({\n  getOrder: () => grid.getVisibleRows().map((row) => String(row.id)),\n  setOrder: (order) => grid.setRows(order.map((id) => pageRows[Number(id) - 1]!)),\n  announce: (message) => (said.textContent = message),\n});\ndemo.view.gridElement.addEventListener(\n  'keydown',\n  (event) => {\n    const id = mover.getHeld() ?? (event.target as Element).closest<HTMLElement>('[data-row-id]')?.dataset.rowId;\n    if (id && mover.handleKey(event.key, id)) {\n      event.preventDefault();\n      event.stopPropagation();\n    }\n  },\n  true,\n);";

export default {
  featureId: 'GRID-A19-F19',
  title: 'Keyboard and screen-reader row reordering',
  description:
    'Provides a fully keyboard-operable alternative to drag-and-drop for moving rows, with announcements at each step. This meets WCAG 2.5.7 (dragging movements) and makes reordering usable for everyone.',
  expectedBehavior:
    'On a focused cell press Space, the arrows and Space again; every step is announced.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createKeyboardRowMover',
      description: 'Space picks up and drops, arrows move, Escape cancels.',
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
      view: { selection: 'none' },
    });
    const said = demo.output('Announcement', 'Focus a row and press Space');
    const mover = createKeyboardRowMover({
      getOrder: () => grid.getVisibleRows().map((row) => String(row.id)),
      setOrder: (order) =>
        grid.setRows(order.map((id) => pageRows[Number(id) - 1]!)),
      announce: (message) => (said.textContent = message),
    });
    demo.view.gridElement.addEventListener(
      'keydown',
      (event) => {
        const id =
          mover.getHeld() ??
          (event.target as Element).closest<HTMLElement>('[data-row-id]')
            ?.dataset.rowId;
        if (id && mover.handleKey(event.key, id)) {
          event.preventDefault();
          event.stopPropagation();
        }
      },
      true,
    );
  },
} satisfies Example;
