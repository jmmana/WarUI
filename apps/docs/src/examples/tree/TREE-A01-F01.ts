import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import {
  labelled,
  mountTree,
  sampleTree,
  TreeDataModel,
  type TreeReadyDetail,
} from '../../lib/tree-demo.js';

const source = `import { TreeDataModel } from '@warlockcode/warui-core';

// No accessor options: the model reads "id", "label" and "children".
const tree = new TreeDataModel({
  data: [
    {
      id: 'docs',
      label: 'Documents',
      children: [
        { id: 'docs/reports', label: 'Reports' },
        { id: 'docs/notes', label: 'Notes', children: [] },
      ],
    },
    { id: 'media', label: 'Media' },
  ],
});

tree.roots.length; // 2
tree.getNode('docs/notes')?.children.length; // 0, rendered as a leaf
tree.expand('docs');
tree.visible().map((node) => node.label);

tree.setData(null); // empty state, no exception`;

export default {
  featureId: 'TREE-A01-F01',
  title: 'Bind a nested (hierarchical) data source',
  description:
    'Render a tree from root objects whose descendants sit in nested children arrays, with no mapping code.',
  expectedBehavior:
    'Expand toggles appear only where the children array is non-empty. Applying edited JSON re-renders the tree. The depth selector changes the nesting exactly. ready reports the root count once. Null data shows the empty state.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'data',
      description:
        'Array of root objects. null or undefined gives the empty state. Items that are not objects are skipped and reported as INVALID_NODE.',
      type: 'readonly T[] | null | undefined',
    },
    {
      kind: 'Property',
      name: 'dataShape',
      description: "The source shape. Only 'hierarchical' is supported.",
      type: "'hierarchical'",
    },
    {
      kind: 'Property',
      name: 'nodeKey',
      description: "Defaults to the 'id' field.",
      type: 'string | ((item: T, parentKey?: string) => unknown)',
    },
    {
      kind: 'Property',
      name: 'nodeLabel',
      description: "Defaults to the 'label' field.",
      type: 'string | ((item: T, node: TreeDataNode<T>) => unknown)',
    },
    {
      kind: 'Property',
      name: 'nodeChildren',
      description: "Defaults to the 'children' field.",
      type: 'string | ((item: T) => unknown)',
    },
    {
      kind: 'Event',
      name: 'ready',
      description:
        'Fires once after the first render. detail.rootCount is the number of root nodes.',
      type: 'CustomEvent<{ rootCount: number }>',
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
    const depth = doc.createElement('select');
    for (let n = 1; n <= 5; n++) depth.add(new Option(String(n), String(n)));
    depth.value = '3';
    const raw = doc.createElement('input');
    raw.type = 'checkbox';
    const json = doc.createElement('pre');
    json.hidden = true;
    json.setAttribute('aria-label', 'Bound data');
    const editor = doc.createElement('textarea');
    editor.rows = 8;
    editor.setAttribute('aria-label', 'Source JSON');
    const status = doc.createElement('output');
    status.setAttribute('aria-label', 'Tree status');

    const model = new TreeDataModel<unknown>();
    const view = mountTree(doc, model, { name: 'Categories' });
    let readyText = '';
    view.element.addEventListener('ready', (event) => {
      const { rootCount } = (event as CustomEvent<TreeReadyDetail>).detail;
      readyText = `ready: ${rootCount} root nodes`;
    });

    const report = () => {
      status.value = [
        readyText,
        `${model.size} nodes`,
        ...model.errors.map((e) => `${e.code} at ${e.paths.join(', ')}`),
      ]
        .filter((part) => part !== '')
        .join(' | ');
    };
    const bind = (data: unknown) => {
      model.setData(data as readonly unknown[] | null | undefined);
      const text = data === undefined ? '' : JSON.stringify(data, null, 2);
      json.textContent = text;
      editor.value = text;
      view.refresh();
      report();
    };
    const apply = () => {
      const text = editor.value.trim();
      if (text === '') {
        bind(null);
        return;
      }
      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch (error) {
        status.value = `Invalid JSON: ${
          error instanceof Error ? error.message : String(error)
        }`;
        return;
      }
      bind(parsed);
    };

    raw.addEventListener('change', () => {
      json.hidden = !raw.checked;
    });
    depth.addEventListener('change', () => bind(sampleTree(depth.valueAsNumber)));

    target.append(
      action(doc, 'Expand all', () => {
        model.expandAll();
        view.refresh();
      }),
      action(doc, 'Collapse all', () => {
        model.collapseAll();
        view.refresh();
      }),
      labelled(doc, 'Sample depth', depth),
      labelled(doc, 'Show raw JSON', raw),
      view.element,
      status,
      json,
      labelled(doc, 'Edit JSON', editor),
      action(doc, 'Apply JSON', apply),
    );
    bind(sampleTree(3));
  },
} satisfies Example;