import type { Example } from '../../lib/examples.js';
import { createCellSpans } from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';

const source =
  "import { createCellSpans } from '@warlockcode/warui-core';\nimport { mountGridDemo } from './_demo/index.js';\n\n    const rows = Array.from({ length: 24 }, (_, i) => ({\n      id: i,\n      time: `${9 + (i % 9)}:00`,\n      a: i % 4 === 2 ? 'Coffee break' : `Talk A${i + 1}`,\n      b: `Talk B${i + 1}`,\n      c: `Talk C${i + 1}`,\n    }));\n    const columns = ['time', 'a', 'b', 'c'].map((id) => ({\n      id,\n      field: id as 'time',\n      header: id === 'time' ? 'Time' : `Room ${id.toUpperCase()}`,\n      width: 170,\n    }));\n    const slots = columns.map((c) => ({\n      id: c.id,\n      ...(c.id === 'a' && {\n        colSpan: ({ row }: { row: (typeof rows)[number] }) =>\n          row.a === 'Coffee break' ? 3 : row.id % 5 === 0 ? 2 : 1,\n      }),\n    }));\n    const spans = createCellSpans<(typeof rows)[number]>({\n      getColumns: () => slots,\n      getRows: () => rows,\n    });\n    mountGridDemo(target, {\n      label: 'Schedule',\n      data: rows,\n      columns,\n      cellSpan: (row, col) => spans.get(row, col),\n    });";

export default {
  featureId: 'GRID-A07-F24',
  title: 'Column spanning',
  description:
    '`colSpan` lets a cell span multiple adjacent columns based on row data, for example section headings or notes rows. Spanning works with column virtualization, pinning boundaries and keyboard navigation.',
  expectedBehavior:
    'Break rows span every time slot and some sessions span two. Arrow keys skip covered cells.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'colSpan',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'ColSpanParams',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'fullWidthRow',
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
    const rows = Array.from({ length: 24 }, (_, i) => ({
      id: i,
      time: `${9 + (i % 9)}:00`,
      a: i % 4 === 2 ? 'Coffee break' : `Talk A${i + 1}`,
      b: `Talk B${i + 1}`,
      c: `Talk C${i + 1}`,
    }));
    const columns = ['time', 'a', 'b', 'c'].map((id) => ({
      id,
      field: id as 'time',
      header: id === 'time' ? 'Time' : `Room ${id.toUpperCase()}`,
      width: 170,
    }));
    const slots = columns.map((c) => ({
      id: c.id,
      ...(c.id === 'a' && {
        colSpan: ({ row }: { row: (typeof rows)[number] }) =>
          row.a === 'Coffee break' ? 3 : row.id % 5 === 0 ? 2 : 1,
      }),
    }));
    const spans = createCellSpans<(typeof rows)[number]>({
      getColumns: () => slots,
      getRows: () => rows,
    });
    mountGridDemo(target, {
      label: 'Schedule',
      data: rows,
      columns,
      cellSpan: (row, col) => spans.get(row, col),
    });
  },
} satisfies Example;
