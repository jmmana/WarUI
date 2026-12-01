import type { Example } from '../../lib/examples.js';
import {
  TreeData,
  button,
  createFlatAdapter,
  createTreeList,
  drawTree,
  loadAll,
  type KeyType,
} from '../../lib/tree-demo.js';

interface CsvRow {
  id: number;
  parent_id: string | null;
  name: string;
}

const rows: readonly CsvRow[] = [
  { id: 1, parent_id: null, name: 'Company' },
  { id: 2, parent_id: '1', name: 'Engineering' },
  { id: 3, parent_id: '1', name: 'Design' },
  { id: 4, parent_id: '2', name: 'Platform' },
  { id: 5, parent_id: '2', name: 'Web' },
];

const source = `import { TreeData, createFlatAdapter } from '@warlockcode/warui-core';

// ids are numbers, parent_id arrives as a string from a CSV import
const keyType = 'string'; // 'strict' | 'string' | 'number'
const dataAdapter = createFlatAdapter(rows, {
  key: 'id',
  parentKey: 'parent_id',
  label: 'name',
  keyType,
});
const tree = new TreeData({ dataAdapter, keyType });
await tree.load();

tree.getNode(2) === tree.getNode('2'); // true when coercion is active`;

export default {
  featureId: 'TREE-A01-F20',
  title: 'Key type normalisation',
  description:
    'A keyType setting decides how numeric and string keys are compared, so mixed id types do not break parent links.',
  expectedBehavior:
    'In strict mode, rows with mismatched types become orphans. With string, the tree assembles correctly.',
  status: 'experimental',
  controls: [
    {
      name: 'keyType',
      label: 'keyType',
      type: 'select',
      default: 'strict',
      options: [
        { value: 'strict', label: 'strict' },
        { value: 'string', label: 'string' },
        { value: 'number', label: 'number' },
      ],
    },
  ],
  api: [
    {
      kind: 'Option',
      name: 'keyType',
      type: "'strict' | 'string' | 'number'",
      description:
        'strict keeps keys as supplied; string compares String(key); number parses keys and reports dataError for unparsable ones.',
    },
    {
      kind: 'Option',
      name: 'parentKey',
      type: 'keyof T | ((item: T) => TreeKey | null)',
      description: 'Flat shape: the field that holds the parent key.',
    },
    {
      kind: 'Method',
      name: 'getNode',
      type: '(key: TreeKey) => TreeDataNode<T> | null',
      description: 'Accepts either key form when coercion is active.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  async render(target, values) {
    const doc = target.ownerDocument;
    const keyType: KeyType =
      values.keyType === 'string' || values.keyType === 'number'
        ? values.keyType
        : 'strict';
    const errors: string[] = [];
    const onDataError = (error: { message: string }): void => {
      errors.push(error.message);
    };
    const adapter = createFlatAdapter(rows, {
      key: 'id',
      parentKey: 'parent_id',
      label: 'name',
      keyType,
      onDataError,
    });
    const tree = new TreeData<CsvRow>({
      dataAdapter: adapter,
      keyType,
      onDataError,
    });
    await tree.load();
    await loadAll(tree);

    const list = createTreeList(doc, 'Imported rows');
    drawTree(doc, tree, list, { all: true });
    const status = doc.createElement('output');
    status.setAttribute('aria-live', 'polite');
    status.value = `keyType ${keyType}: ${adapter.orphans.length} orphan(s) shown as roots${errors.length ? `, ${errors.length} data error(s)` : ''}`;

    const types = doc.createElement('pre');
    types.hidden = true;
    const all = tree
      .getRoots()
      .flatMap((root) => [root, ...(tree.getDescendants(root.key) ?? [])]);
    types.textContent = all
      .map(
        (node) =>
          `${node.label}: key ${JSON.stringify(node.key)} (${typeof node.key}), parent ${
            node.parentKey === null
              ? 'none'
              : `${JSON.stringify(node.parentKey)} (${typeof node.parentKey})`
          }`,
      )
      .join('\n');

    target.append(
      button(doc, 'Show the resolved key types', () => {
        types.hidden = !types.hidden;
      }),
      status,
      list,
      types,
    );
  },
} satisfies Example;