import type { Example } from '../../lib/examples.js';
import {
  button,
  checkboxOf,
  createLog,
  labelled,
  sampleTree,
  selectOf,
  TreeDemoView,
  wireLog,
  type FolderItem,
} from '../../lib/tree-demo.js';

const source = `import { buildTreeData } from '@warlockcode/warui-core';

// No options: the tree reads "id", "label" and "children".
const tree = buildTreeData([
  {
    id: 'documents',
    label: 'Documents',
    children: [
      { id: 'documents.1', label: 'Reports' },
      { id: 'documents.2', label: 'Invoices', children: [] },
    ],
  },
  { id: 'media', label: 'Media' },
]);

tree.roots.length; // 2 (root count, the detail of the "ready" event)
tree.roots[0]?.children.map((node) => node.label); // ['Reports', 'Invoices']
tree.errors; // [] (diagnostics for invalid items)`;

export default {
  featureId: 'TREE-A01-F01',
  title: 'Bind a nested data source',
  description:
    'Bind an array of root objects whose descendants sit in nested "children" arrays, with no accessor options.',
  expectedBehavior:
    'Root nodes show an expand affordance only where the children array is non-empty. Applying edited JSON re-renders the tree. The depth selector changes the visible nesting levels exactly.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'buildTreeData',
      type: '(data: readonly T[] | null | undefined, options?: TreeDataOptions<T>) => TreeData<T>',
      description:
        'Binds nested data. Null or undefined data gives an empty tree. Invalid items are skipped and reported in errors.',
    },
    {
      kind: 'Option',
      name: 'data',
      type: 'readonly T[] | null | undefined',
      description: 'Array of root objects. Node order matches array order at every level.',
    },
    {
      kind: 'Option',
      name: 'dataShape',
      type: "'hierarchical'",
      description: 'Shape of the source. Only the nested shape is supported for now.',
    },
    {
      kind: 'Option',
      name: 'nodeKey',
      type: 'string | function',
      description: 'Default "id". See TREE-A01-F02.',
    },
    {
      kind: 'Option',
      name: 'nodeLabel',
      type: 'string | function',
      description: 'Default "label". See TREE-A01-F03.',
    },
    {
      kind: 'Option',
      name: 'nodeChildren',
      type: 'string',
      description: 'Field path of the child array. Default "children".',
    },
    {
      kind: 'Event',
      name: 'ready',
      type: '{ count: number }',
      description:
        'Fired once after the first render with the root node count. The demo view dispatches it as war-ready.',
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
    let depth = 3;
    let data: FolderItem[] | null | undefined = sampleTree(depth);

    const view = new TreeDemoView<FolderItem>(doc);
    const log = createLog(doc);
    wireLog(view, log);

    const json = doc.createElement('textarea');
    json.setAttribute('aria-label', 'Bound data (JSON)');
    json.rows = 12;
    json.cols = 60;
    const editor = doc.createElement('div');
    editor.hidden = true;

    const bind = (next: FolderItem[] | null | undefined): void => {
      data = next;
      json.value = JSON.stringify(data, null, 2);
      const tree = view.bind(data);
      log.write(`bound ${tree.roots.length} roots, ${tree.size} nodes`);
    };

    const depthSelect = selectOf(doc, ['1', '2', '3', '4', '5'], '3', (value) => {
      depth = Number(value);
      bind(sampleTree(depth));
    });

    const apply = button(doc, 'Apply JSON', () => {
      try {
        bind(JSON.parse(json.value) as FolderItem[] | null);
      } catch (error) {
        log.write(
          `Invalid JSON: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    });
    editor.append(json, doc.createElement('br'), apply);

    const toggle = checkboxOf(doc, false, (checked) => {
      editor.hidden = !checked;
    });

    target.append(
      button(doc, 'Expand all', () => view.expandAll()),
      button(doc, 'Collapse all', () => view.collapseAll()),
      labelled(doc, 'Sample depth', depthSelect),
      labelled(doc, 'Show raw JSON', toggle),
      editor,
      view.element,
      log.element,
    );
    bind(data);
  },
} satisfies Example;