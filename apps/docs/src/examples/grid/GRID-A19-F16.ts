import { createRowHeights, estimateRowHeight } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';

const source =
  "const rows = pageRows.slice(0, 60).map((row) => ({ ...row, subject: `Note ${row.id} ${'with more detail '.repeat((row.id % 4) * 3)}` }));\nconst heights = createRowHeights<(typeof rows)[number]>({\n  getRowId: (row) => row.id,\n  getRowHeight: (row) => estimateRowHeight(row.subject, 220),\n});\nconst { demo } = mountPageDemo(target, {\n  rows,\n  view: {\n    rowHeight: (row) => heights.getRowHeight(row),\n    renderCell: (host, _row, columnId, value) => {\n      if (columnId !== 'subject') return false;\n      host.style.whiteSpace = 'normal';\n      host.textContent = String(value);\n      return true;\n    },\n  },\n});\ndemo.button('Row 1 at 120px', () => {\n  heights.setRowHeight('1', 120);\n  demo.refresh();\n});\ndemo.button('Reset heights', () => {\n  heights.resetRowHeights();\n  demo.refresh();\n});";

export default {
  featureId: 'GRID-A19-F16',
  title: 'Auto row height and row height API',
  description:
    'Measures rows to fit wrapped or multi-line content and exposes methods to set or reset row heights at runtime. Content-driven layouts then stay correct after edits, resizes or font loading.',
  expectedBehavior:
    'Long notes get taller rows; the buttons set and reset a height.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'estimateRowHeight',
      description: 'Height that fits wrapped text.',
    },
    { kind: 'Method', name: 'setRowHeight', description: 'Overrides one row.' },
    {
      kind: 'Method',
      name: 'resetRowHeights',
      description: 'Removes overrides.',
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
    const rows = pageRows
      .slice(0, 60)
      .map((row) => ({
        ...row,
        subject: `Note ${row.id} ${'with more detail '.repeat((row.id % 4) * 3)}`,
      }));
    const heights = createRowHeights<(typeof rows)[number]>({
      getRowId: (row) => row.id,
      getRowHeight: (row) => estimateRowHeight(row.subject, 220),
    });
    const { demo } = mountPageDemo(target, {
      rows,
      view: {
        rowHeight: (row) => heights.getRowHeight(row),
        renderCell: (host, _row, columnId, value) => {
          if (columnId !== 'subject') return false;
          host.style.whiteSpace = 'normal';
          host.textContent = String(value);
          return true;
        },
      },
    });
    demo.button('Row 1 at 120px', () => {
      heights.setRowHeight('1', 120);
      demo.refresh();
    });
    demo.button('Reset heights', () => {
      heights.resetRowHeights();
      demo.refresh();
    });
  },
} satisfies Example;
