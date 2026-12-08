import {
  createGrid,
  createTreeColumn,
  createTreeData,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { markTreeRow, positionOf } from './_demo/cells.js';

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
  controls: [],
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

  render(target) {
    const tree = createTreeData<Category>({
      rowData: categories,
      getRowId: (row) => row.id,
      defaultExpanded: true,
    });
    type Line = {
      id: string;
      name: string;
      code: string;
      level: number;
      hasChildren: boolean;
      expanded: boolean;
    };
    let rtl = false;
    const column = createTreeColumn(tree, {
      columns: ['name', 'code'],
      treeColumn: 'name',
      treeIndent: 20,
      treeIcons: 'chevron',
      showTreeLines: false,
      direction: 'ltr',
    });
    const lines = (): Line[] =>
      tree.getRows().map((row) => ({
        id: row.id,
        name: row.data.name,
        code: row.data.code,
        level: row.level,
        hasChildren: row.hasChildren,
        expanded: row.expanded,
      }));
    const view = createGrid<Line>({
      batching: 'sync',
      rows: lines(),
      getRowId: (row) => row.id,
      columns: [
        { id: 'name', field: 'name', header: 'Name', width: 300 },
        { id: 'code', field: 'code', header: 'Code', width: 180 },
      ],
    });
    const toggle = (line: Line | undefined) => {
      if (!line?.hasChildren) return false;
      column.toggle(line.id);
      view.setRows(lines());
      return true;
    };
    const demo = mountGridDemo<Line>(target, {
      grid: view,
      label: 'Categories',
      selection: 'none',
      editable: [],
      onRowActivate: (_id, line) => {
        toggle(line);
      },
      renderCell: (host, line, columnId, value) => {
        markTreeRow(host, {
          'aria-level': line.level,
          'aria-expanded': column.getAriaExpanded(line.id),
        });
        const content = host.ownerDocument.createElement('span');
        column.renderCell(content, line.id, columnId, String(value));
        host.append(content);
      },
    });
    const grid = demo.view.gridElement;
    grid.setAttribute('role', 'treegrid');
    grid.dir = 'ltr';
    grid.addEventListener(
      'keydown',
      (event) => {
        const at = positionOf(event.target);
        const line = at && view.getVisibleRows()[at.rowIndex];
        if (!line?.hasChildren) return;
        const open = rtl ? 'ArrowLeft' : 'ArrowRight';
        const close = rtl ? 'ArrowRight' : 'ArrowLeft';
        if (
          event.key === 'Enter' ||
          (event.key === open && !line.expanded) ||
          (event.key === close && line.expanded)
        ) {
          event.preventDefault();
          event.stopPropagation();
          toggle(line);
        }
      },
      true,
    );
    const redraw = () => demo.refresh();
    demo.input(
      'Tree indent',
      { type: 'number', min: '8', max: '40', value: '20' },
      (value) => {
        column.setTreeIndent(Math.max(0, Number(value) || 0));
        redraw();
      },
    );
    demo.toggle('Show tree lines', false, (on) => {
      column.setShowTreeLines(on);
      redraw();
    });
    demo.select(
      'Icon set',
      [
        ['chevron', 'Chevron'],
        ['plus-minus', 'Plus and minus'],
        ['triangle', 'Triangle'],
      ],
      (value) => {
        column.setTreeIcons(value as 'chevron' | 'plus-minus' | 'triangle');
        redraw();
      },
    );
    demo.select(
      'Tree column',
      [
        ['name', 'Name'],
        ['code', 'Code'],
      ],
      (value) => {
        column.setTreeColumn(value);
        redraw();
      },
    );
    demo.toggle('Mirror tree for right-to-left', false, (on) => {
      rtl = on;
      column.setDirection(on ? 'rtl' : 'ltr');
      grid.dir = on ? 'rtl' : 'ltr';
      redraw();
    });
  },
} satisfies Example;
