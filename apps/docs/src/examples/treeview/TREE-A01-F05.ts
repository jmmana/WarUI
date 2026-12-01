import type { Example } from '../../lib/examples.js';
import {
  buildTree,
  checkbox,
  labelled,
  mountTree,
} from '../../lib/tree-demo.js';

interface Department {
  id: string;
  name: string;
  childCount: number;
}

const departments: Department[] = [
  { id: 'eng', name: 'Engineering', childCount: 4 },
  { id: 'ops', name: 'Operations', childCount: 2 },
  { id: 'people', name: 'People', childCount: 0 },
  { id: 'finance', name: 'Finance', childCount: 3 },
];

const source = `import { buildTree } from '@warlockcode/warui-core';

// Departments carry childCount but no children arrays.
const result = buildTree(departments, {
  nodeKey: 'id',
  nodeHasChildren: (department) => department.childCount > 0,
});
// Every department with childCount > 0 is a collapsed parent (aria-expanded="false").
// If nodeHasChildren returns false, loaded children are ignored and a dev warning is raised.`;

export default {
  featureId: 'TREE-A01-F05',
  title: 'hasChildren accessor for unloaded branches',
  description:
    'nodeHasChildren tells the tree that a node has descendants that are not in the data yet.',
  expectedBehavior:
    'With the accessor on, departments with childCount > 0 show a collapsed toggle. With it off, every node appears as a leaf. Setting childCount to 0 removes the toggle. Expanding a parent without loaded children shows "No items".',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'nodeHasChildren',
      type: 'string | ((item: T) => unknown)',
      description:
        'Decides whether a node is a parent. Truthy values count as true. When unset, parent status comes from the length of the children array.',
    },
    {
      kind: 'Option',
      name: 'nodeChildren',
      type: 'string | ((item: T) => Iterable<T> | null | undefined)',
      description:
        'Loaded children, used for rendering only when nodeHasChildren allows them.',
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
    const rows = departments.map((d) => ({ ...d }));
    const accessor = checkbox(doc, true);
    const leaves = checkbox(doc, false);
    const count = doc.createElement('input');
    count.type = 'number';
    count.min = '0';
    const selectedOutput = doc.createElement('output');
    const live = doc.createElement('output');
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    const host = doc.createElement('div');
    let selected = rows[0];

    const showSelected = (): void => {
      selectedOutput.value = selected ? `Selected: ${selected.name}` : '';
      count.value = selected ? String(selected.childCount) : '';
      count.disabled = !selected;
    };

    const refresh = mountTree<Department>(host, {
      name: 'Departments',
      expanded: new Set(),
      label: (node) => `${node.item.name} (${node.item.childCount})`,
      announce: (message) => {
        live.textContent = '';
        live.textContent = message;
      },
      onFocus: (key) => {
        selected = rows.find((d) => d.id === key);
        showSelected();
      },
      roots() {
        const nodeHasChildren = leaves.checked
          ? () => false
          : accessor.checked
            ? (d: Department) => d.childCount > 0
            : undefined;
        return buildTree(rows, { nodeKey: 'id', nodeHasChildren }).roots;
      },
    });

    for (const control of [accessor, leaves])
      control.addEventListener('input', refresh);
    count.addEventListener('input', () => {
      if (!selected) return;
      selected.childCount = Math.max(0, Math.trunc(count.valueAsNumber) || 0);
      refresh();
    });
    showSelected();

    target.append(
      labelled(doc, 'Use nodeHasChildren', accessor),
      labelled(doc, 'Force all nodes to be leaves', leaves),
      labelled(doc, 'childCount of the selected node', count),
      selectedOutput,
      host,
      live,
    );
  },
} satisfies Example;