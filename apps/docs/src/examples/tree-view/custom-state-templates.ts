import type { Example } from '../../lib/examples.js';
import { demoOptions, renderTreeDemo, treeSources } from '../../lib/tree-demo.js';

const example: Example = {
  featureId: 'TREE-A02-F06',
  title: 'TreeView custom loading, error and empty templates',
  description:
    'Replace the built-in loading, error and empty rows with your own templates. Each template receives { node, depth, error?, retry, cancel }. A template that throws falls back to the default template and emits a warning. Template authors must keep the tree structure intact: state rows are not treeitems, skeleton rows are aria-hidden and unfocusable, and interactive elements inside an error template are reached with Tab from the node.',
  expectedBehavior:
    "Switching the template set changes the rendering immediately. The skeleton set shows skeletonRowCount hidden bars at the child indentation level. The branded error template has a 'Try again' button that calls the same retry action as retryNode, plus a 'Contact support' link. 'Force state' shows the chosen state on the selected node; forcing 'error' shows the template with a synthetic error, and its retry has no effect because the node did not fail.",
  status: 'experimental',
  api: [
    {
      kind: 'option',
      name: 'loadingTemplate',
      type: '(context) => TemplateResult',
      description: 'Replaces the loading row. Receives { node, depth, error?, retry, cancel }.',
    },
    {
      kind: 'option',
      name: 'errorTemplate',
      type: '(context) => TemplateResult',
      description: 'Replaces the error row. context.retry has the same effect as retryNode.',
    },
    {
      kind: 'option',
      name: 'emptyTemplate',
      type: '(context) => TemplateResult',
      description: 'Replaces the empty row.',
    },
    {
      kind: 'option',
      name: 'skeletonRowCount',
      type: 'number',
      description: 'Number of skeleton rows, clamped to 1–5. Default 3.',
    },
  ],
  controls: [
    {
      name: 'templateSet',
      label: 'Template set',
      type: 'select',
      default: 'default',
      options: [
        { value: 'default', label: 'default' },
        { value: 'skeleton', label: 'skeleton' },
        { value: 'branded', label: 'branded' },
      ],
    },
    {
      name: 'skeletonRowCount',
      label: 'skeletonRowCount (1–5)',
      type: 'number',
      default: 3,
      min: 1,
      max: 5,
    },
    {
      name: 'forceState',
      label: 'Force state on selected node',
      type: 'select',
      default: 'none',
      options: [
        { value: 'none', label: 'none' },
        { value: 'loading', label: 'loading' },
        { value: 'error', label: 'error' },
        { value: 'empty', label: 'empty' },
      ],
    },
  ],
  sources: treeSources(`import {
  TreeModel,
  renderStateTemplate,
  skeletonRowsFor,
} from '@warlockcode/warui-core';

const tree = new TreeModel(roots, { /* ... */ });

// Render a state row for a node. A throwing template falls back and warns.
const context = tree.stateContext('0'); // { node, depth, error?, retry, cancel }
const element = renderStateTemplate(
  'error',
  (c) => renderBrandedError(c), // your template
  context,
  (c) => renderDefaultError(c),
);

// Skeleton rows: hidden from assistive technology and not focusable.
for (const row of skeletonRowsFor(context, 3)) {
  // row.depth is the child level; render aria-hidden="true" without tabindex.
}`),
  render(target, values) {
    renderTreeDemo(target, {
      ...demoOptions(values),
      emptyChildrenBehavior: 'show-empty-row',
    });
  },
};

export default example;
