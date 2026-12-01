import type { Example } from '../../lib/examples.js';
import { demoOptions, renderTreeDemo, treeSources } from '../../lib/tree-demo.js';

const example: Example = {
  featureId: 'TREE-A02-F05',
  title: 'TreeView per-node error state with manual retry',
  description:
    'When a loader rejects (or throws synchronously), only that node goes into the error state. It shows a message and a Retry action; the rest of the tree keeps working. The errorMessage mapper turns errors into friendly text, and falls back to a generic message when it throws or the error is not an Error.',
  expectedBehavior:
    "A failed load shows a warning icon on the node and an error row with a Retry button. Clicking Retry, or calling retryNode(id), reloads only that node; a successful retry removes the error UI completely. The error is announced through an assertive live region, the node is linked to the error text with aria-describedby, and the Retry button is keyboard reachable with the accessible name 'Retry loading {label}'. Retry while a load is in flight does nothing.",
  status: 'experimental',
  api: [
    {
      kind: 'option',
      name: 'errorMessage',
      type: '(error, node) => string',
      description:
        'Maps a load error to the message shown. A throwing mapper or a non-Error without a mapper gives a generic message.',
    },
    {
      kind: 'method',
      name: 'retryNode',
      type: '(id: string) => Promise<void>',
      description:
        'Calls the loader again for that node only. Does nothing unless the node is in the error state.',
    },
    {
      kind: 'event',
      name: 'loadError',
      type: '{ node, error }',
      description:
        'Fires when a loader rejects or throws. The demo dispatches it as war-load-error.',
    },
    {
      kind: 'method',
      name: 'getNodeLoadState',
      type: "(id: string) => 'idle' | 'loading' | 'loaded' | 'empty' | 'error' | undefined",
      description: 'The load state of a node.',
    },
  ],
  controls: [
    {
      name: 'failureRate',
      label: 'Failure rate (0–100%)',
      type: 'number',
      default: 0,
      min: 0,
      max: 100,
    },
    {
      name: 'failNext',
      label: 'Fail next request',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'errorMessageMapper',
      label: 'errorMessage mapper',
      type: 'select',
      default: 'friendly',
      options: [
        { value: 'raw', label: 'raw' },
        { value: 'friendly', label: 'friendly' },
      ],
    },
    {
      name: 'retryPlacement',
      label: 'Retry placement',
      type: 'select',
      default: 'row',
      options: [
        { value: 'row', label: 'error row' },
        { value: 'inline', label: 'inline button' },
      ],
    },
  ],
  sources: treeSources(`import { TreeModel, retryLabel } from '@warlockcode/warui-core';

const tree = new TreeModel(roots, {
  children: () => undefined,
  label: 'name',
  hasLazyChildren: (item) => item.folder === true,
  loadChildren: (item, signal) => fetchFolder(item, signal),
  errorMessage: (error, node) => \`Couldn't load \${node.label}\`,
  onLoadError: ({ node, error }) => report(node.id, error),
});

tree.expand('0');
// Later, for example from a Retry button:
if (tree.getNodeLoadState('0') === 'error') await tree.retryNode('0');
button.setAttribute('aria-label', retryLabel(tree.find('0')));`),
  render(target, values) {
    renderTreeDemo(target, demoOptions(values));
  },
};

export default example;
