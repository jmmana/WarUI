import { createGrid, renderGridCellText } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
  controls: [
    {
      name: 'inspect',
      label: 'Show cell inspection',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'format',
      label: 'Return markup from formatter',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'selected',
      label: 'Inspect comment',
      type: 'select',
      default: '2',
      options: comments.map((_, index) => ({
        label: `Comment ${index + 1}`,
        value: String(index),
      })),
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'User comments');
    const headings = table.createTHead().insertRow();
    const header = doc.createElement('th');
    header.scope = 'col';
    header.textContent = 'Comment';
    headings.append(header);
    const body = table.createTBody();
    const inspection = doc.createElement('output');
    inspection.setAttribute('aria-label', 'Cell inspection');
    const grid = createGrid({
      rows: comments.map((comment, id) => ({ comment, id })),
      getRowId: (row) => row.id,
      columns: [
        {
          id: 'comment',
          field: 'comment',
          ...(values.format && {
            valueFormatter: (value) => `<b>${String(value)}</b>`,
          }),
        },
      ],
    });
    target.append(table);
    if (values.inspect) target.append(inspection);
    void grid.attachRenderer({
      role: 'grid',
      render(frame) {
        body.replaceChildren();
        frame.rows.forEach((row, index) => {
          const cell = body.insertRow().insertCell();
          renderGridCellText(cell, row.cells[0]);
          if (index === Number(values.selected)) {
            inspection.textContent = `${cell.childElementCount} elements · ${cell.childNodes.length} text nodes`;
          }
        });
      },
    });
    return () => grid.dispose();
  },
} satisfies Example;
