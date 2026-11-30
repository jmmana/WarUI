import { TreeModel } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples';

interface Entry {
  name: string;
  subfolders?: Entry[];
  files?: Entry[];
}

const data: Entry[] = [
  {
    name: 'Documents',
    subfolders: [
      {
        name: 'Reports',
        files: [{ name: 'q1.pdf' }, { name: 'q2.pdf' }],
      },
      { name: 'Letters', files: [{ name: 'offer.docx' }] },
    ],
    files: [{ name: 'readme.txt' }],
  },
  {
    name: 'Media',
    subfolders: [
      {
        name: 'Photos',
        subfolders: [{ name: '2024', files: [{ name: 'beach.jpg' }] }],
      },
    ],
    files: [{ name: 'intro.mp4' }],
  },
];

const html = `<war-tree-view id="tree"></war-tree-view>
<script type="module">
  const tree = document.getElementById('tree');
  tree.data = folders;
  tree.nodeLabel = 'name';
  // Subfolders first, then files.
  tree.nodeChildren = (item) => [...(item.subfolders ?? []), ...(item.files ?? [])];
</script>`;

const react = `<WarTreeView
  data={folders}
  nodeLabel="name"
  nodeChildren={(item) => [...(item.subfolders ?? []), ...(item.files ?? [])]}
/>`;

const angular = `<war-tree-view
  [data]="folders"
  nodeLabel="name"
  [nodeChildren]="children"
></war-tree-view>

// component: children = (item: Entry) => [...(item.subfolders ?? []), ...(item.files ?? [])];`;

const vue = `<WarTreeView
  :data="folders"
  node-label="name"
  :node-children="(item) => [...(item.subfolders ?? []), ...(item.files ?? [])]"
/>`;

const blazor = `<WarTreeView TItem="Entry"
             Data="folders"
             NodeLabel="@(e => e.Name)"
             NodeChildren="@(e => e.Subfolders.Concat(e.Files))" />`;

const example: Example = {
  featureId: 'TREE-A01-F04',
  title: 'TreeView: configurable children accessor',
  description:
    'nodeChildren defines where a node keeps its descendants, as a field path or a function. A folder API with separate subfolders and files arrays is bound without reshaping the data.',
  expectedBehavior:
    'Turning off "include files" hides file nodes, and folders that held only files become leaves. Reordering changes sibling order and keeps the expanded folders open. A field that does not hold a list is logged as INVALID_CHILDREN and the node is a leaf.',
  status: 'planned',
  api: [
    {
      kind: 'property',
      name: 'nodeChildren',
      type: 'string | ((item) => Iterable | null | undefined)',
      description:
        'Field path or function returning the children of an item. Any iterable is converted to an array; null and undefined mean no children.',
    },
    {
      kind: 'event',
      name: 'dataError',
      type: "{ code: 'INVALID_CHILDREN' | 'CIRCULAR_REFERENCE'; id: string; message: string }",
      description:
        'Emitted when the accessor returns a non-list value or an item is its own ancestor. The node is treated as a leaf.',
    },
  ],
  controls: [
    {
      name: 'mode',
      label: 'Children mode',
      type: 'select',
      default: 'function',
      options: [
        { value: 'field', label: 'Field' },
        { value: 'function', label: 'Function' },
      ],
    },
    {
      name: 'field',
      label: "Field (used in field mode, try 'files' or 'name')",
      type: 'text',
      default: 'subfolders',
    },
    {
      name: 'includeFiles',
      label: 'Include files (function mode)',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'filesFirst',
      label: 'Put files before folders (function mode)',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: { html, react, angular, vue, blazor },
  render(target, values) {
    const mode = String(values.mode);
    const field = String(values.field) || 'subfolders';
    const includeFiles = values.includeFiles === true;
    const filesFirst = values.filesFirst === true;
    const log: string[] = [];

    const model = new TreeModel<Entry>(data, {
      label: 'name',
      children:
        mode === 'function'
          ? (item) => {
              const folders = item.subfolders ?? [];
              const files = includeFiles ? (item.files ?? []) : [];
              return filesFirst ? [...files, ...folders] : [...folders, ...files];
            }
          : field,
      onDataError: (e) => log.push(`${e.code} at ${e.id}: ${e.message}`),
    });

    const draw = (): void => {
      target.replaceChildren();
      const list = document.createElement('ul');
      list.setAttribute('role', 'tree');
      list.style.listStyle = 'none';
      list.style.margin = '0';
      list.style.padding = '0';
      for (const row of model.rows()) {
        const siblings = row.node.parent
          ? row.node.parent.children
          : model.nodes;
        const li = document.createElement('li');
        li.setAttribute('role', 'treeitem');
        li.setAttribute('aria-level', String(row.depth + 1));
        li.setAttribute('aria-setsize', String(siblings.length));
        li.setAttribute('aria-posinset', String(siblings.indexOf(row.node) + 1));
        if (row.hasChildren)
          li.setAttribute('aria-expanded', String(row.expanded));
        li.style.paddingInlineStart = `${row.depth * 1.25}rem`;
        if (row.hasChildren) {
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = `${row.expanded ? '▾' : '▸'} ${row.node.label}`;
          button.addEventListener('click', () => model.toggle(row.node.id));
          li.append(button);
        } else {
          li.textContent = row.node.label;
        }
        list.append(li);
      }
      target.append(list);
      const output = document.createElement('pre');
      output.textContent =
        log.length > 0 ? log.join('\n') : 'No data errors reported.';
      target.append(output);
    };

    model.onChange(draw);
    draw();
  },
};

export default example;