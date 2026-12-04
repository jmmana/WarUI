import { createColumnModel } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const model = createColumnModel({
  columns: [{ id: 'name' }, { id: 'internal-cost', hidden: true }],
  onColumnVisibilityChanged: (e) => log(e.columnIds, e.visible),
});
model.setColumnsVisible(['internal-cost', 'margin'], true); // one event
model.isColumnVisible('internal-cost'); // true
model.getVisibleColumnCount(); // for aria-colcount
model.getFocusFallback('margin'); // where focus goes when it is hidden`;

const names = [
  'SKU',
  'Product',
  'Category',
  'Supplier',
  'Stock',
  'Price',
  'Internal Cost',
  'Margin',
  'Updated',
  'Owner',
];
const slug = (name: string) => name.toLowerCase().replace(/\s+/g, '-');
const WIDTH = 120;

export default {
  featureId: 'GRID-A08-F12',
  title: 'Column visibility toggle',
  description:
    'Show or hide columns through their definition or the API without removing them from the column model. Hidden columns keep their width, position and pin side.',
  expectedBehavior:
    'Toggling a checkbox hides or shows the column immediately. A re-shown column returns to its original position and width. A batch call emits a single event. When focus is on a column that gets hidden, it moves to the nearest visible header.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnDef.hidden',
      description: 'Start the column hidden.',
    },
    {
      kind: 'Method',
      name: 'api.setColumnsVisible',
      description: 'Shows or hides several columns with one event.',
    },
    {
      kind: 'Method',
      name: 'api.isColumnVisible',
      description: 'Reports whether a column is visible.',
    },
    {
      kind: 'Event',
      name: 'columnVisibilityChanged',
      description: 'Fires once per batch with columnIds, visible and source.',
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
    const doc = target.ownerDocument;
    const logPanel = doc.createElement('ul');
    logPanel.setAttribute('role', 'log');
    logPanel.setAttribute('aria-label', 'Event log');
    logPanel.style.cssText = 'max-height:6rem;overflow:auto;margin:0.5rem 0';
    const model = createColumnModel({
      columns: names.map((name) => ({
        id: slug(name),
        hidden: name === 'Internal Cost',
      })),
      defaultColumnDef: { width: WIDTH },
      onColumnVisibilityChanged: (e) => {
        const item = doc.createElement('li');
        item.textContent = `columnVisibilityChanged ${e.columnIds.join(',')} visible=${e.visible} source=${e.source}`;
        logPanel.append(item);
      },
    });
    const labels = new Map(names.map((n) => [slug(n), n] as const));

    const fieldset = doc.createElement('fieldset');
    const legend = doc.createElement('legend');
    legend.textContent = 'Visible columns';
    fieldset.append(legend);
    const boxes = new Map<string, HTMLInputElement>();
    for (const name of names) {
      const input = doc.createElement('input');
      input.type = 'checkbox';
      input.addEventListener('change', () => {
        model.setColumnsVisible([slug(name)], input.checked);
        render();
      });
      const label = doc.createElement('label');
      label.style.marginRight = '0.75rem';
      label.append(input, ' ' + name);
      boxes.set(slug(name), input);
      fieldset.append(label);
    }
    const showAll = doc.createElement('button');
    showAll.type = 'button';
    showAll.textContent = 'Show all';
    showAll.addEventListener('click', () => {
      model.setColumnsVisible([...boxes.keys()], true);
      render();
    });
    const role = doc.createElement('select');
    role.add(new Option('Viewer', 'viewer'));
    role.add(new Option('Admin', 'admin'));
    const roleLabel = doc.createElement('label');
    roleLabel.append('Role ', role);
    roleLabel.style.marginLeft = '1rem';
    role.addEventListener('change', () => {
      model.setColumnsVisible(
        ['internal-cost', 'margin'],
        role.value === 'admin',
      );
      render();
    });

    const empty = doc.createElement('p');
    empty.setAttribute('role', 'status');
    const scroller = doc.createElement('div');
    scroller.style.cssText = 'overflow-x:auto;border:1px solid #8886';
    const grid = doc.createElement('div');
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', 'Products');
    scroller.append(grid);

    function render(focusedHidden?: string) {
      const order = model.getDisplayOrder();
      grid.setAttribute('aria-colcount', String(order.length));
      for (const [id, input] of boxes)
        input.checked = model.isColumnVisible(id);
      const style = `box-sizing:border-box;width:${WIDTH}px;flex:none;padding:4px 8px;overflow:hidden;white-space:nowrap`;
      const rows: HTMLElement[] = [];
      for (let r = -1; r < 4; r++) {
        const row = doc.createElement('div');
        row.setAttribute('role', 'row');
        row.style.cssText = `display:flex${r < 0 ? ';font-weight:600' : ''}`;
        for (const id of order) {
          const cell = doc.createElement('div');
          cell.setAttribute('role', r < 0 ? 'columnheader' : 'gridcell');
          cell.setAttribute('aria-colindex', String(model.getAriaColIndex(id)));
          cell.dataset.column = id;
          cell.style.cssText = style;
          if (r < 0) cell.tabIndex = 0;
          cell.textContent =
            r < 0 ? labels.get(id)! : `${labels.get(id)!} ${r + 1}`;
          row.append(cell);
        }
        rows.push(row);
      }
      grid.replaceChildren(...(order.length ? rows : []));
      empty.textContent = order.length ? '' : 'All columns are hidden.';
      if (focusedHidden) {
        const next = model.getFocusFallback(focusedHidden);
        grid
          .querySelector<HTMLElement>(
            `[role="columnheader"][data-column="${next}"]`,
          )
          ?.focus();
      }
    }

    grid.addEventListener('keydown', (event) => {
      const id = (event.target as HTMLElement).dataset.column;
      if (event.key !== 'Delete' || !id) return;
      model.setColumnsVisible([id], false);
      render(id);
    });
    const hint = doc.createElement('p');
    hint.textContent = 'Focus a header and press Delete to hide its column.';

    target.append(
      hint,
      fieldset,
      showAll,
      roleLabel,
      scroller,
      empty,
      logPanel,
    );
    render();
  },
} satisfies Example;
