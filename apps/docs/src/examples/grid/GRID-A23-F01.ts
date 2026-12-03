import { createAccessibleGrid, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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

function text(node: {
  role: string;
  name?: string;
  children?: readonly { role: string; name?: string }[];
}, depth = 0): string[] {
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
  controls: [
    {
      name: 'rowHeaderField',
      label: 'Row header field',
      type: 'select',
      default: 'name',
      options: [
        { value: 'none', label: 'None' },
        { value: 'name', label: 'Product' },
        { value: 'sku', label: 'SKU' },
      ],
    },
    {
      name: 'tree',
      label: 'Show accessibility tree',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'header',
      label: 'Show header row',
      type: 'checkbox',
      default: true,
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    target.replaceChildren();
    const grid = createGrid({
      batching: 'sync',
      rows,
      columns: [
        { id: 'sku', field: 'sku', header: 'SKU' },
        { id: 'name', field: 'name', header: 'Product' },
        { id: 'category', field: 'category', header: 'Category' },
        { id: 'price', field: 'price', header: 'Price' },
        { id: 'stock', field: 'stock', header: 'Stock' },
        { id: 'supplier', field: 'supplier', header: 'Supplier' },
      ],
    });
    const field = String(values.rowHeaderField);
    const view = createAccessibleGrid(grid, {
      label: 'Inventory',
      headerVisible: values.header === true,
      ...(field !== 'none' && { rowHeaderField: field }),
    });
    const holder = doc.createElement('div');
    target.append(holder);
    view.render(holder);
    if (values.tree === true) {
      const panel = doc.createElement('section');
      panel.setAttribute('role', 'region');
      panel.setAttribute('aria-label', 'Accessibility tree');
      const pre = doc.createElement('pre');
      pre.textContent = text(view.getAccessibilityTree()).slice(0, 40).join('\n');
      panel.append(pre);
      target.append(panel);
    }
  },
} satisfies Example;
