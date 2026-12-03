import {
  createCheckboxSelection,
  isInteractiveTarget,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const selection = createCheckboxSelection({
  checkboxSelection: true,
  selectOnRowClick: false,
  checkboxColumnPinned: true,
  getRowKeys: () => keys,
});
selection.toggleCheckbox('1', { shiftKey: false });`;

const articles = Array.from({ length: 8 }, (_, i) => ({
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
    const doc = target.ownerDocument;
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Selection');
    const scroller = doc.createElement('div');
    scroller.style.cssText = 'width:360px;overflow:auto;border:1px solid gray';
    const grid = doc.createElement('div');
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', 'Articles');
    grid.setAttribute('aria-multiselectable', 'true');
    grid.style.minWidth = '640px';
    scroller.append(grid);

    const selection = createCheckboxSelection({
      checkboxSelection: values.checkboxSelection === true,
      selectOnRowClick: values.selectOnRowClick === true,
      checkboxColumnPinned: values.pinned === true,
      getRowKeys: () => articles.map((a) => a.key),
      getRowLabel: (key) =>
        articles.find((a) => a.key === key)?.title ?? key,
      onSelectionChange: () => paint(),
      ...(values.custom === true && {
        renderSelectionCell: ({ checked, document: d }) => {
          const box = d.createElement('span');
          box.textContent = checked ? '\u2611' : '\u2610';
          return box;
        },
      }),
    });

    const cell = (role: string, text: string, pinned = false) => {
      const node = doc.createElement('div');
      node.setAttribute('role', role);
      node.textContent = text;
      node.style.cssText = 'padding:4px 8px;flex:none';
      if (pinned)
        node.style.cssText +=
          ';position:sticky;left:0;background:Canvas;z-index:1';
      return node;
    };
    const widths = [160, 120, 360];
    const paint = () => {
      const column = selection.getColumn();
      const rows: HTMLElement[] = [];
      const header = doc.createElement('div');
      header.setAttribute('role', 'row');
      header.style.display = 'flex';
      if (column) {
        const h = cell('columnheader', '', column.pinned);
        h.setAttribute('aria-label', column.header);
        h.style.width = `${column.width}px`;
        header.append(h);
      }
      ['Title', 'Author', 'Summary'].forEach((t, i) => {
        const h = cell('columnheader', t);
        h.style.width = `${widths[i]}px`;
        header.append(h);
      });
      rows.push(header);
      for (const article of articles) {
        const row = doc.createElement('div');
        row.setAttribute('role', 'row');
        row.setAttribute(
          'aria-selected',
          String(selection.isSelected(article.key)),
        );
        row.style.display = 'flex';
        if (column) {
          const c = cell('gridcell', '', column.pinned);
          c.style.width = `${column.width}px`;
          selection.renderCell(c, article.key);
          row.append(c);
        }
        [article.title, article.author, article.summary].forEach((t, i) => {
          const c = cell('gridcell', t);
          c.style.width = `${widths[i]}px`;
          row.append(c);
        });
        row.addEventListener('click', (event) => {
          if (isInteractiveTarget(event.target, row)) return;
          selection.rowClick(article.key, event);
        });
        rows.push(row);
      }
      grid.replaceChildren(...rows);
      status.textContent = `${selection.getSelectedCount()} selected`;
    };
    paint();
    target.append(status, scroller);
  },
} satisfies Example;
