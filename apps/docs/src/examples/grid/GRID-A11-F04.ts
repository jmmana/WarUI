import {
  createCheckboxSelection,
  createGrid,
  isInteractiveTarget,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const selection = createCheckboxSelection({
  checkboxSelection: true,
  selectOnRowClick: false,
  checkboxColumnPinned: true,
  getRowKeys: () => keys,
});
selection.toggleCheckbox('1', { shiftKey: false });`;

interface Article {
  key: string;
  title: string;
  author: string;
  summary: string;
}
const articles: Article[] = Array.from({ length: 500 }, (_, i) => ({
  key: String(i + 1),
  title: `Article ${i + 1}`,
  author: `Author ${i + 1}`,
  summary: `A long summary of article ${i + 1} that makes this column wide enough to scroll`,
}));

export default {
  featureId: 'GRID-A11-F04',
  title: 'Checkbox selection column',
  description: 'Select articles with a leading checkbox column.',
  expectedBehavior:
    'Ticking a checkbox toggles that row without clearing the others. With selectOnRowClick off, clicking elsewhere in the row does not select. Shift+clicking a checkbox selects a range from the anchor.',
  controls: [
    {
      name: 'checkboxSelection',
      label: 'checkboxSelection',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'selectOnRowClick',
      label: 'selectOnRowClick',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'pinned',
      label: 'Pin checkbox column',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'custom',
      label: 'Custom checkbox renderer',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    { kind: 'Property', name: 'checkboxSelection', type: 'boolean' },
    { kind: 'Property', name: 'selectOnRowClick', type: 'boolean' },
    { kind: 'Property', name: 'checkboxColumnPinned', type: 'boolean' },
    { kind: 'Property', name: 'checkboxColumnWidth', type: 'number' },
    { kind: 'Property', name: 'renderSelectionCell', type: 'function' },
  ].map((entry) => ({ ...entry, description: entry.name })),
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const selection = createCheckboxSelection({
      checkboxSelection: values.checkboxSelection === true,
      selectOnRowClick: values.selectOnRowClick === true,
      checkboxColumnPinned: values.pinned === true,
      getRowKeys: () => articles.map((a) => a.key),
      getRowLabel: (key) => articles.find((a) => a.key === key)?.title ?? key,
      onSelectionChange: () => update(),
      ...(values.custom === true && {
        renderSelectionCell: ({ checked, document: d }) => {
          const box = d.createElement('span');
          box.textContent = checked ? '☑' : '☐';
          return box;
        },
      }),
    });
    const select = selection.getColumn();
    const grid = createGrid<Article>({
      batching: 'sync',
      rows: articles,
      columns: [
        ...(select
          ? [{ id: '__select', header: select.header, width: select.width }]
          : []),
        { id: 'title', field: 'title', header: 'Title', width: 160 },
        { id: 'author', field: 'author', header: 'Author', width: 120 },
        { id: 'summary', field: 'summary', header: 'Summary', width: 420 },
      ],
      getRowId: (a) => a.key,
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Articles',
      selection: 'multiple',
      editable: [],
      rowId: (a) => a.key,
      isRowSelected: (key) => selection.isSelected(key),
      pinned: () => (select?.pinned ? { __select: 'left' } : {}),
      decorateHeader: (cell, columnId) => {
        if (columnId !== '__select' || !select) return;
        cell.setAttribute('aria-label', select.header);
        cell.querySelector('.wgd-label')?.replaceChildren();
      },
      renderCell: (cell, row, columnId) => {
        if (columnId !== '__select') return false;
        selection.renderCell(cell, row.key);
      },
      onRowActivate: (key, _row, event) => {
        if (isInteractiveTarget(event.target, demo.view.gridElement)) return;
        selection.rowClick(key, event as MouseEvent);
      },
    });
    const status = demo.output('Selection', '0 selected', 'Selected');
    function update() {
      status.value = `${selection.getSelectedCount()} selected`;
      demo.refresh();
    }
  },
} satisfies Example;
