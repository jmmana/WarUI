import type { Example } from '../../lib/examples.js';
import { createCellSpans } from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createCellSpans,
  defineWarGrid,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const rows = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  time: \`\${9 + (i % 9)}:00\`,
  a: i % 4 === 2 ? 'Coffee break' : \`Talk A\${i + 1}\`,
  b: \`Talk B\${i + 1}\`,
  c: \`Talk C\${i + 1}\`,
}));
const columns = ['time', 'a', 'b', 'c'].map((id) => ({
  id,
  field: id as 'time',
  header: id === 'time' ? 'Time' : \`Room \${id.toUpperCase()}\`,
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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Schedule';
warGrid.rowData = rows;
warGrid.columns = columns;
warGrid.selectionMode = 'multiple';
warGrid.viewOptions = {
  cellSpan: (row, col) => spans.get(row, col),
};
target.append(warGrid);
`;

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
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'ColSpanParams',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'fullWidthRow',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
  ],
  sources: gridSources(snippet),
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
