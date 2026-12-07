import { createGrid, renderGridCellText } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Comment {
  id: number;
  comment: string;
}

const comments = [
  'Needs review',
  '<script>0</script>',
  '<img src="invalid" onerror="">',
  '&lt;b&gt;encoded text&lt;/b&gt;',
  'Left \u202E right',
  '',
  'Ready',
  'Español',
  'עברית',
  '日本語',
];
const source = `renderGridCellText(cell, frame.rows[rowIndex]?.cells[columnIndex]);`;

export default {
  featureId: 'GRID-A29-F01',
  title: 'Literal cell text',
  description: 'Display comments and formatter output safely as text.',
  expectedBehavior: 'Markup and entities are displayed exactly as entered.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'column.valueFormatter',
      description: 'Formats the cell as text.',
    },
    {
      kind: 'Method',
      name: 'renderGridCellText',
      description: 'Writes direction-isolated text to a grid cell.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    let format = false;
    let selected = 2;
    const formatter = (value: unknown) => `<b>${String(value)}</b>`;
    const build = () =>
      createGrid<Comment>({
        batching: 'sync',
        getRowId: (row) => String(row.id),
        defaultColDef: { sortable: true },
        rows: comments.map((comment, id) => ({ comment, id })),
        columns: [
          {
            id: 'comment',
            field: 'comment',
            header: 'Comment',
            ...(format && { valueFormatter: formatter }),
          },
        ],
      });
    let inspection: HTMLOutputElement | undefined;
    const demo = mountGridDemo<Comment>(target, {
      grid: build(),
      label: 'User comments',
      height: 360,
      selection: 'single',
      editable: [],
      hideStatus: true,
      renderCell(host, row, _columnId, value) {
        renderGridCellText(host, format ? formatter(value) : value);
        if (row.id === selected && inspection) {
          inspection.value = `${host.childElementCount} elements \u00b7 ${host.childNodes.length} text nodes`;
        }
        return true;
      },
    });
    demo.toggle('Show cell inspection', true, (on) => {
      const box = inspection?.parentElement;
      if (box) box.hidden = !on;
    });
    demo.toggle('Return markup from formatter', false, (on) => {
      format = on;
      demo.setGrid(build());
    });
    demo.select(
      'Inspect comment',
      comments.map(
        (_, index) => [String(index), `Comment ${index + 1}`] as const,
      ),
      (value) => {
        selected = Number(value);
        demo.refresh();
      },
      String(selected),
    );
    inspection = demo.output('Cell inspection', '', 'Inspection');
    demo.refresh();
  },
} satisfies Example;
