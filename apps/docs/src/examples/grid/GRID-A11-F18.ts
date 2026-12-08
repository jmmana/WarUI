import { attachCellInteraction } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageColumns } from './_demo/page-demo.js';

const source =
  "const { demo } = mountPageDemo(target, {\n  columns: [...pageColumns.slice(0, 2), { id: 'action', header: 'Action', width: 160 }],\n  view: {\n    selection: 'none',\n    renderCell: (host, row, columnId) => {\n      if (columnId !== 'action') return false;\n      const button = document.createElement('button');\n      button.type = 'button';\n      button.tabIndex = -1;\n      button.textContent = `Open ${row.id}`;\n      host.append(button);\n      return true;\n    },\n  },\n});\nconst mode = demo.output('Mode', 'navigation');\nattachCellInteraction(demo.view.gridElement, (next) => (mode.textContent = next));";

export default {
  featureId: 'GRID-A11-F18',
  title: 'Interactive cell content mode (Enter/F2 and Escape)',
  description:
    "Cells containing buttons, links, inputs or editors have a navigation mode and an interaction mode. Enter or F2 moves the focus into the cell's widgets, Tab cycles within them, and Escape returns to grid navigation. This avoids conflicts between arrow keys and inner widgets.",
  expectedBehavior:
    'Enter on an action cell focuses its button; Escape returns to the cell.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'attachCellInteraction',
      description: "Enter or F2 enters a cell's controls",
    },
    { kind: 'Option', name: 'Escape leaves.', description: '' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const { demo } = mountPageDemo(target, {
      columns: [
        ...pageColumns.slice(0, 2),
        { id: 'action', header: 'Action', width: 160 },
      ],
      view: {
        selection: 'none',
        renderCell: (host, row, columnId) => {
          if (columnId !== 'action') return false;
          const button = document.createElement('button');
          button.type = 'button';
          button.tabIndex = -1;
          button.textContent = `Open ${row.id}`;
          host.append(button);
          return true;
        },
      },
    });
    const mode = demo.output('Mode', 'navigation');
    attachCellInteraction(
      demo.view.gridElement,
      (next) => (mode.textContent = next),
    );
  },
} satisfies Example;
