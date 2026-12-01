import { TreeModel, type TreeConfig } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createLog, mountTree } from '../../lib/tree-demo.js';

interface Category {
  id: string;
  name: string;
  childCount?: number;
}

const source = `const tree = new TreeModel(categories, {
  children: 'children',
  label: 'name',
  // Either read a field (a boolean, or a count where > 0 means children)...
  hasChildrenField: 'childCount',
  // ...or decide with a callback. Return undefined when unknown.
  // hasChildren: (item) => item.childCount === undefined ? undefined : item.childCount > 0,
  unknownChildrenMode: 'assume-expandable', // or 'assume-leaf' (default)
  loadChildren,
});`;

const catalog = (): Category[] => [
  { id: 'electronics', name: 'Electronics', childCount: 3 },
  { id: 'books', name: 'Books', childCount: 0 },
  { id: 'garden', name: 'Garden' },
  { id: 'toys', name: 'Toys', childCount: 2 },
  { id: 'cards', name: 'Gift cards', childCount: 0 },
  { id: 'outlet', name: 'Outlet' },
];

export default {
  featureId: 'TREEVIEW-A02-F02',
  title: 'hasChildren hint without loading',
  description:
    'A node declares whether it may have children, so the expander shows or hides without fetching.',
  expectedBehavior:
    'Nodes with a false hint render no expander and never call the loader. Nodes without a hint follow the selected mode. An expandable node that loads zero children becomes a leaf.',
  status: 'experimental',
  controls: [
    {
      type: 'select',
      name: 'mode',
      label: 'Mode for undefined hint',
      default: 'assume-expandable',
      options: [
        { value: 'assume-expandable', label: 'assume-expandable' },
        { value: 'assume-leaf', label: 'assume-leaf' },
      ],
    },
    {
      type: 'select',
      name: 'source',
      label: 'Hint source',
      default: 'field',
      options: [
        { value: 'field', label: 'Field name' },
        { value: 'callback', label: 'Callback' },
      ],
    },
    { type: 'checkbox', name: 'badge', label: 'Show hint badge', default: true },
  ],
  api: [
    {
      kind: 'Option',
      name: 'hasChildren',
      type: '(item) => boolean | undefined',
      description: 'Hint whether an item may have children. Wins over the field.',
    },
    {
      kind: 'Option',
      name: 'hasChildrenField',
      type: 'string',
      description: 'Field path holding a boolean hint or a child count.',
    },
    {
      kind: 'Method',
      name: 'isLeaf',
      type: '(node) => boolean',
      description: 'True for a node with no children and nothing left to load.',
    },
    {
      kind: 'Option',
      name: 'unknownChildrenMode',
      type: "'assume-expandable' | 'assume-leaf'",
      description:
        'How a node with an undefined hint is treated. Default assume-leaf. Inline children always win over the hint.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const log = createLog(doc, 'Request log');
    const heading = doc.createElement('h3');
    heading.textContent = 'Request log';
    const mode =
      values.mode === 'assume-expandable' ? 'assume-expandable' : 'assume-leaf';
    const hintSource: Partial<TreeConfig<Category>> =
      values.source === 'callback'
        ? {
            hasChildren: (item) =>
              item.childCount === undefined ? undefined : item.childCount > 0,
          }
        : { hasChildrenField: 'childCount' };
    const model = new TreeModel<Category>(catalog(), {
      children: 'children',
      label: 'name',
      unknownChildrenMode: mode,
      ...hintSource,
      loadChildren: async (item) => {
        log.add(`loadChildren(${item.id}) called`);
        if (item.id === 'garden') return [];
        return [1, 2].map((n) => ({
          id: `${item.id}-${n}`,
          name: `${item.name} ${n}`,
          childCount: 0,
        }));
      },
    });
    const view = mountTree(doc, model, {
      label: 'Product catalog',
      ...(values.badge === true
        ? {
            badge: (item: Category) =>
              `[hint: ${item.childCount === undefined ? 'unknown' : item.childCount > 0}]`,
          }
        : {}),
    });
    target.append(view.element, heading, log.element);
    view.refresh();
  },
} satisfies Example;