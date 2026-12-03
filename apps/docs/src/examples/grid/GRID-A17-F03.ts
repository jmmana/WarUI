import { createTreeColumn, createTreeData } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const tree = createTreeData({ rowData, getRowId: (r) => r.id, defaultExpanded: true });
const treeColumn = createTreeColumn(tree, { columns: ['name', 'code'], treeIndent: 20 });
treeColumn.renderCell(cell, row.id, 'name', row.data.name);`;

interface Category {
  id: string;
  name: string;
  code: string;
  children?: Category[];
}

const categories: Category[] = [
  {
    id: 'electronics',
    name: 'Electronics',
    code: 'C-1',
    children: [
      {
        id: 'computers',
        name: 'Computers',
        code: 'C-11',
        children: [
          {
            id: 'laptops',
            name: 'Laptops',
            code: 'C-111',
            children: [
              { id: 'gaming', name: 'Gaming laptops', code: 'C-1111' },
            ],
          },
          { id: 'desktops', name: 'Desktops', code: 'C-112' },
        ],
      },
      { id: 'phones', name: 'Phones', code: 'C-12' },
    ],
  },
  {
    id: 'home',
    name: 'Home',
    code: 'C-2',
    children: [{ id: 'kitchen', name: 'Kitchen', code: 'C-21' }],
  },
];

export default {
  featureId: 'GRID-A17-F03',
  title: 'Tree column with indentation and toggle icons',
  description:
    'A category tree whose tree column indents by depth and shows expand and collapse icons.',
  expectedBehavior:
    'Indentation updates live. Tree lines connect parents to their children. Switching the tree column moves the toggles. In RTL the indent and icons are mirrored.',
  controls: [
    {
      name: 'treeIndent',
      label: 'Tree indent',
      type: 'number',
      min: 8,
      max: 40,
      default: 20,
    },
    {
      name: 'showTreeLines',
      label: 'Show tree lines',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'icons',
      label: 'Icon set',
      type: 'select',
      default: 'chevron',
      options: [
        { label: 'Chevron', value: 'chevron' },
        { label: 'Plus and minus', value: 'plus-minus' },
        { label: 'Triangle', value: 'triangle' },
      ],
    },
    {
      name: 'treeColumn',
      label: 'Tree column',
      type: 'select',
      default: 'name',
      options: [
        { label: 'Name', value: 'name' },
        { label: 'Code', value: 'code' },
      ],
    },
    {
      name: 'rtl',
      label: 'Mirror tree for right-to-left',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'createTreeColumn',
      description: 'Designates the tree column.',
    },
    {
      kind: 'Property',
      name: 'treeIndent',
      type: 'number',
      description: 'Pixels per level.',
    },
    {
      kind: 'Property',
      name: 'treeIcons',
      type: 'TreeIconSet | TreeIcons',
      description: 'Toggle icons.',
    },
    {
      kind: 'Property',
      name: 'showTreeLines',
      type: 'boolean',
      description: 'Connector guide lines.',
    },
    {
      kind: 'Property',
      name: 'leafIndentPlaceholder',
      type: 'boolean',
      description: 'Reserve toggle width in leaves.',
    },
    {
      kind: 'Property',
      name: 'treeCellRenderer',
      type: 'TreeCellRenderer',
      description: 'Custom cell renderer.',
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
    const tree = createTreeData<Category>({
      rowData: categories,
      getRowId: (row) => row.id,
      defaultExpanded: true,
    });
    const rtl = values.rtl === true;
    const column = createTreeColumn(tree, {
      columns: ['name', 'code'],
      treeColumn: String(values.treeColumn),
      treeIndent: Number(values.treeIndent),
      treeIcons: values.icons as 'chevron' | 'plus-minus' | 'triangle',
      showTreeLines: values.showTreeLines === true,
      direction: rtl ? 'rtl' : 'ltr',
    });
    const table = doc.createElement('table');
    table.setAttribute('role', 'treegrid');
    table.setAttribute('aria-label', 'Categories');
    table.dir = rtl ? 'rtl' : 'ltr';
    const head = table.createTHead().insertRow();
    for (const label of ['Name', 'Code']) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = label;
      head.append(th);
    }
    const body = table.createTBody();
    const draw = (focusId?: string) => {
      body.replaceChildren();
      tree.getRows().forEach((row, index) => {
        const tr = body.insertRow();
        tr.dataset.rowId = row.id;
        tr.tabIndex = index === 0 ? 0 : -1;
        tr.setAttribute('aria-level', String(row.level));
        const expanded = column.getAriaExpanded(row.id);
        if (expanded) tr.setAttribute('aria-expanded', expanded);
        const name = tr.insertCell();
        column.renderCell(name, row.id, 'name', row.data.name);
        const code = tr.insertCell();
        column.renderCell(code, row.id, 'code', row.data.code);
        tr.addEventListener('click', () => {
          if (!row.hasChildren) return;
          column.toggle(row.id);
          draw(row.id);
        });
        tr.addEventListener('keydown', (event) => {
          const open = rtl ? 'ArrowLeft' : 'ArrowRight';
          const close = rtl ? 'ArrowRight' : 'ArrowLeft';
          if (
            row.hasChildren &&
            (event.key === 'Enter' ||
              (event.key === open && !row.expanded) ||
              (event.key === close && row.expanded))
          ) {
            event.preventDefault();
            column.toggle(row.id);
            draw(row.id);
          }
        });
      });
      if (focusId)
        body.querySelector<HTMLElement>(`[data-row-id="${focusId}"]`)?.focus();
    };
    draw();
    target.append(table);
  },
} satisfies Example;
