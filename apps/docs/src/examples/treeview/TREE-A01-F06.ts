import type { Example } from '../../lib/examples.js';
import {
  button,
  buildTree,
  diagnostics,
  labelled,
  mountTree,
  select,
  showErrors,
  textInput,
  TreeDataException,
  type TreeDataError,
  type TreeDataNode,
} from '../../lib/tree-demo.js';

interface Row {
  id: number;
  parent_id: number | null;
  name: string;
}

const rootNames = ['Electronics', 'Books', 'Home', 'Sports'];

// 30 rows: 4 roots, 12 second-level rows and 14 third-level rows.
const initialRows = (): Row[] =>
  Array.from({ length: 30 }, (_, i) => {
    const id = i + 1;
    const parent_id =
      id <= 4 ? null : id <= 16 ? ((id - 5) % 4) + 1 : ((id - 17) % 12) + 5;
    return { id, parent_id, name: rootNames[i] ?? `Category ${id}` };
  });

const source = `import { buildTree } from '@warlockcode/warui-core';

// rows: [{ id: 1, parent_id: null, name: 'Electronics' }, { id: 5, parent_id: 1, ... }]
const result = buildTree(rows, {
  nodeKey: 'id',
  dataShape: 'flat',
  parentKey: 'parent_id',
  rootParentValue: null,
  orphanPolicy: 'promoteToRoot', // or 'drop' | 'drop-silent' | 'error'
  onDataError: (error) => console.warn(error.code, error.key, error.parentKey),
});
// Row order does not matter. The build is O(n): one pass to index, one to link, one to walk.`;

export default {
  featureId: 'TREE-A01-F06',
  title: 'Flat source with parentId',
  description:
    "dataShape: 'flat' builds the hierarchy from rows that reference their parent through parentKey.",
  expectedBehavior:
    'Shuffling the rows does not change the tree structure. An orphan row is handled according to the selected policy, and the diagnostics log records it. Rows in a cycle are skipped and reported.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'dataShape',
      type: "'hierarchical' | 'flat'",
      description: "Set to 'flat' to build the tree from parent references.",
    },
    {
      kind: 'Option',
      name: 'parentKey',
      type: 'string | ((row: T) => unknown)',
      description:
        "Reads the parent id of a row. Default 'parentId'. Number and string forms of an id match.",
    },
    {
      kind: 'Option',
      name: 'rootParentValue',
      type: 'unknown',
      description:
        'Parent value that marks a root, besides null and undefined. It wins over a row that has that id.',
    },
    {
      kind: 'Option',
      name: 'orphanPolicy',
      type: "'promoteToRoot' | 'drop' | 'drop-silent' | 'error'",
      description:
        "What happens to a row whose parent is missing. 'error' reports the row and throws TreeDataException.",
    },
    {
      kind: 'Event',
      name: 'dataError',
      type: "{ code: 'ORPHAN', key, parentKey }",
      description:
        'Raised for orphans (except with drop-silent). Rows that are their own parent or sit in a cycle report CYCLE.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    let rows = initialRows();
    let nextId = 100;

    const parentField = textInput(doc, 'parent_id');
    const rootValue = select(doc, [
      ['null', 'null'],
      ['zero', '0'],
      ['empty', 'empty string'],
    ]);
    const policy = select(doc, [
      ['promoteToRoot', 'promoteToRoot'],
      ['drop', 'drop'],
      ['drop-silent', 'drop-silent'],
      ['error', 'error'],
    ]);
    const log = diagnostics(doc);
    const table = doc.createElement('pre');
    table.setAttribute('aria-label', 'Flat rows');
    table.style.maxHeight = '24rem';
    table.style.overflow = 'auto';
    const host = doc.createElement('div');
    const layout = doc.createElement('div');
    layout.style.display = 'grid';
    layout.style.gridTemplateColumns = '1fr 1fr';
    layout.style.gap = '1rem';
    layout.append(table, host);

    let stopped = false;
    const refresh = mountTree<Row>(host, {
      name: 'Categories',
      expanded: new Set(['1', '2', '3', '4']),
      label: (node) => node.item.name,
      roots(): readonly TreeDataNode<Row>[] {
        const errors: TreeDataError[] = [];
        let roots: TreeDataNode<Row>[] = [];
        stopped = false;
        try {
          roots = buildTree(rows, {
            nodeKey: 'id',
            dataShape: 'flat',
            parentKey: parentField.value || 'parent_id',
            rootParentValue:
              rootValue.value === 'zero'
                ? 0
                : rootValue.value === 'empty'
                  ? ''
                  : null,
            orphanPolicy: policy.value as 'promoteToRoot',
            onDataError: (error) => errors.push(error),
          }).roots;
        } catch (error) {
          if (!(error instanceof TreeDataException)) throw error;
          stopped = true;
        }
        showErrors(log, errors);
        if (stopped)
          log.textContent += '\nBuild stopped: orphanPolicy is "error".';
        return roots;
      },
    });

    const update = (): void => {
      table.textContent = [
        'id\tparent_id\tname',
        ...rows.map((r) => `${r.id}\t${r.parent_id ?? 'null'}\t${r.name}`),
      ].join('\n');
      refresh();
    };
    for (const control of [parentField, rootValue, policy])
      control.addEventListener('input', update);

    target.append(
      labelled(doc, 'parentKey field', parentField),
      labelled(doc, 'rootParentValue', rootValue),
      labelled(doc, 'orphanPolicy', policy),
      button(doc, 'Shuffle rows', () => {
        const next = [...rows];
        for (let i = next.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const a = next[i];
          const b = next[j];
          if (a && b) {
            next[i] = b;
            next[j] = a;
          }
        }
        rows = next;
        update();
      }),
      button(doc, 'Add orphan row', () => {
        rows = [
          ...rows,
          { id: nextId, parent_id: 9999, name: `Orphan ${nextId}` },
        ];
        nextId++;
        update();
      }),
      layout,
      log,
    );
    update();
  },
} satisfies Example;