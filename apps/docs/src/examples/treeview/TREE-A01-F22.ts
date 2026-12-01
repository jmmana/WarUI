import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import {
  mountTree,
  TreeData,
  TreeDataError,
  type MultiParentPolicy,
  type SelectionTracking,
} from '../../lib/tree-demo.js';

const source = `import { TreeData } from '@warlockcode/warui-core';

const tree = new TreeData(
  {
    shape: 'adjacency',
    data: {
      nodes: [{ id: 'lib' }, { id: 'button' }, { id: 'input' }, { id: 'select' }, { id: 'icon' }],
      edges: [
        { parent: 'lib', child: 'button' },
        { parent: 'lib', child: 'input' },
        { parent: 'lib', child: 'select' },
        { parent: 'button', child: 'icon' },
        { parent: 'input', child: 'icon' },
        { parent: 'select', child: 'icon' },
      ],
    },
  },
  { multiParentPolicy: 'duplicate', selectionTracking: 'instance' },
);
const placements = tree.getInstances('icon'); // lib/button/icon, lib/input/icon, lib/select/icon`;

interface Part {
  id: string;
  name: string;
}

const nodes: Part[] = [
  { id: 'lib', name: 'Component library' },
  { id: 'button', name: 'Button' },
  { id: 'input', name: 'Input' },
  { id: 'select', name: 'Select' },
  { id: 'icon', name: 'Icon' },
  { id: 'glyph', name: 'Glyph set' },
];

const edges = [
  { parent: 'lib', child: 'button' },
  { parent: 'lib', child: 'input' },
  { parent: 'lib', child: 'select' },
  { parent: 'button', child: 'icon' },
  { parent: 'input', child: 'icon' },
  { parent: 'select', child: 'icon' },
  { parent: 'icon', child: 'glyph' },
];

export default {
  featureId: 'TREE-A01-F22',
  title: 'Multi-parent (DAG) handling in adjacency sources',
  description:
    'A shared node with several parents is rejected, kept under its first parent, or rendered in every location.',
  expectedBehavior:
    "With 'duplicate', the shared Icon node appears three times, each with its own state, and getInstances lists all of them. Editing the data updates every instance.",
  status: 'experimental',
  controls: [
    {
      name: 'multiParentPolicy',
      label: 'multiParentPolicy',
      type: 'select',
      default: 'duplicate',
      options: [
        { value: 'error', label: 'error' },
        { value: 'firstEdge', label: 'firstEdge' },
        { value: 'duplicate', label: 'duplicate' },
      ],
    },
    {
      name: 'selectionTracking',
      label: 'Track selection by',
      type: 'select',
      default: 'instance',
      options: [
        { value: 'instance', label: 'Instance' },
        { value: 'key', label: 'Data key (highlights siblings elsewhere)' },
      ],
    },
  ],
  api: [
    {
      kind: 'Option',
      name: 'multiParentPolicy',
      type: "'error' | 'firstEdge' | 'duplicate'",
      description:
        'What to do when a node has several parents. Cycles are rejected in every policy.',
    },
    {
      kind: 'Function',
      name: 'instanceKey',
      type: '(path: readonly string[]) => string',
      description:
        'Deterministic key of a placement, built from the data keys on the path from the root.',
    },
    {
      kind: 'Method',
      name: 'getInstances',
      type: '(key: string) => readonly TreeInstance[]',
      description: 'Lists every placement of a data key.',
    },
    {
      kind: 'Option',
      name: 'maxInstances',
      type: 'number',
      description:
        'Caps the number of placements (default 10000). Exceeding it fails with an instanceLimit error.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    target.replaceChildren();
    const host = doc.createElement('div');
    const status = doc.createElement('output');
    status.setAttribute('aria-label', 'Tree status');
    const placements = doc.createElement('pre');
    placements.setAttribute('aria-label', 'Icon placements');
    target.append(host, status, placements);

    let model: TreeData<Part>;
    try {
      model = new TreeData<Part>(
        { shape: 'adjacency', data: { nodes, edges } },
        {
          multiParentPolicy: String(values.multiParentPolicy) as MultiParentPolicy,
          selectionTracking: String(values.selectionTracking) as SelectionTracking,
        },
      );
    } catch (error) {
      status.value =
        error instanceof TreeDataError
          ? `${error.code}: ${error.message}`
          : 'Unable to build the tree';
      return;
    }
    for (const inst of model.instances()) model.expand(inst.instanceKey);

    const draw = mountTree(
      host,
      model,
      (item) => item.name,
      () => {
        const icons = model.getInstances('icon');
        status.value = `Icon appears ${icons.length} time(s)`;
        placements.textContent = icons
          .map(
            (i) =>
              `${i.instanceKey}${model.isSelected(i.instanceKey) ? '  (selected)' : ''}`,
          )
          .join('\n');
      },
    );
    let version = 1;
    target.append(
      action(doc, 'Rename Icon', () => {
        version += 1;
        model.updateItem('icon', { name: `Icon v${version}` });
        draw();
      }),
    );
  },
} satisfies Example;