import { createAccessibleGrid, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const view = createAccessibleGrid(grid, { label: 'Inventory', rowHeaderField: 'name' });
view.render(container);`;

const rows = Array.from({ length: 20 }, (_, i) => ({
  sku: `SKU-${i + 1}`,
  name: `Product ${i + 1}`,
  category: i % 2 ? 'Tools' : 'Office',
  price: 5 + i,
  stock: i % 7,
  supplier: `Supplier ${(i % 3) + 1}`,
}));

function text(
  node: {
    role: string;
    name?: string;
    children?: readonly { role: string; name?: string }[];
  },
  depth = 0,
): string[] {
  const line = `${'  '.repeat(depth)}${node.role}${node.name ? ` "${node.name}"` : ''}`;
  const kids = (node.children ?? []) as (typeof node)[];
  return [line, ...kids.flatMap((k) => text(k, depth + 1))];
}

export default {
  featureId: 'GRID-A23-F01',
  title: 'ARIA grid role structure',
  description:
    'Render grid, rowgroup, row, columnheader, rowheader and gridcell roles.',
  expectedBehavior:
    'The tree shows grid > rowgroup > row > cells. The row header column gets rowheader.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createAccessibleGrid',
      description: 'Renders and describes the ARIA role structure.',
    },
    {
      kind: 'Method',
      name: 'getAccessibilityTree',
      description: 'Returns the role tree.',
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
    const grid = createGrid({
      batching: 'sync',
      rows,
      getRowId: (row) => row.sku,
      defaultColDef: { sortable: true },
      columns: [
        { id: 'sku', field: 'sku', header: 'SKU' },
        { id: 'name', field: 'name', header: 'Product' },
        { id: 'category', field: 'category', header: 'Category' },
        { id: 'price', field: 'price', header: 'Price' },
        { id: 'stock', field: 'stock', header: 'Stock' },
        { id: 'supplier', field: 'supplier', header: 'Supplier' },
      ],
    });
    let field = 'name';
    let headerVisible = true;
    const view = createAccessibleGrid(grid, {
      label: 'Inventory',
      rowHeaderField: field,
    });
    // Tall enough for all 20 rows, so every row header is in the DOM.
    const demo = mountGridDemo(target, {
      grid,
      label: 'Inventory',
      height: 760,
      renderCell(host, _row, columnId) {
        host.parentElement?.setAttribute(
          'role',
          columnId === field ? 'rowheader' : 'gridcell',
        );
        return false;
      },
    });
    demo.select(
      'Row header field',
      [
        ['none', 'None'],
        ['name', 'Product'],
        ['sku', 'SKU'],
      ],
      (value) => {
        field = value;
        view.setRowHeaderField(value === 'none' ? undefined : value);
        update();
      },
      field,
    );
    demo.toggle('Show accessibility tree', true, (on) => {
      demo.box('Accessibility tree').hidden = !on;
    });
    demo.toggle('Show header row', true, (on) => {
      headerVisible = on;
      view.setHeaderVisible(on);
      update();
    });
    const tree = demo.code('Accessibility tree');
    tree.setAttribute('role', 'region');
    const validation = demo.output('Structure validation', '', 'Validation');

    function update() {
      demo.refresh();
      const head =
        demo.view.gridElement.querySelector<HTMLElement>('[role=row]');
      if (head) {
        // A hidden header stays in the accessibility tree.
        head.style.opacity = headerVisible ? '' : '0';
        head.style.blockSize = headerVisible ? '' : '1px';
        head.style.overflow = headerVisible ? '' : 'hidden';
      }
      tree.textContent = text(view.getAccessibilityTree())
        .slice(0, 40)
        .join('\n');
      const result = view.validate(demo.view.gridElement);
      validation.value = result.valid
        ? 'Valid ARIA structure'
        : result.errors.join(', ');
    }
    grid.subscribe((s) => s.version, update);
    update();
  },
} satisfies Example;
