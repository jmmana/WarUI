import type { Example } from '../../lib/examples';
import {
  actionButton,
  coreSources,
  createDemoTree,
  createServer,
  mountTree,
} from '../../lib/tree-demo';

const code = `import { TreeData } from '@warlockcode/warui-core';

const tree = new TreeData({
  getKey: (n) => n.id,
  nodeHasChildren: (n) => n.folder,
  cache: true,
  loadChildren: (node, { signal }) => fetch('/api/children/' + node.id, { signal }).then((r) => r.json()),
});

tree.on('loadingChange', ({ key, loading, count }) => console.log(key, loading, count));
tree.on('loadError', ({ key, error }) => console.error(key, error));

await tree.expand('alpha');
await tree.retryLoad('alpha'); // after a failure`;

const example: Example = {
  featureId: 'TREE-A01-F17',
  title: 'Lazy children loading with a loader callback',
  description:
    'loadChildren(node, { signal }) fetches children when a node with children is expanded. Concurrent expansions share one request.',
  expectedBehavior:
    'Expanding shows a loading row and then the children. A failure shows an inline error row with Retry. Collapsing during a load cancels it through the AbortSignal.',
  status: 'experimental',
  api: [
    {
      kind: 'option',
      name: 'loadChildren',
      type: '(item, { signal }) => Promise<T[]>',
      description: 'Loads the children of a node on demand.',
    },
    {
      kind: 'option',
      name: 'nodeHasChildren',
      type: '(item) => boolean',
      description: 'Marks unloaded nodes that can be expanded.',
    },
    {
      kind: 'event',
      name: 'loadingChange',
      type: '{ key, loading, count? }',
      description: 'Fires when a load starts and when it ends.',
    },
    {
      kind: 'event',
      name: 'loadError',
      type: '{ key, error }',
      description: 'Fires when a load fails or loaded keys clash.',
    },
    {
      kind: 'method',
      name: 'retryLoad',
      type: '(key) => Promise<DataDiff>',
      description: 'Runs the loader again for a node.',
    },
  ],
  controls: [
    {
      name: 'latency',
      label: 'Latency (ms)',
      type: 'number',
      default: 800,
      min: 0,
      max: 3000,
    },
    {
      name: 'failureRate',
      label: 'Failure rate (%)',
      type: 'number',
      default: 0,
      min: 0,
      max: 100,
    },
    { name: 'cache', label: 'Cache loaded children', type: 'checkbox', default: true },
  ],
  sources: coreSources(code),
  render(target, values) {
    target.replaceChildren();
    const net = {
      latency: Number(values.latency ?? 800),
      failureRate: Number(values.failureRate ?? 0),
    };
    const server = createServer();
    const tree = createDemoTree(server, net, values.cache !== false);
    const toolbar = document.createElement('div');
    const host = document.createElement('div');
    target.append(toolbar, host);
    toolbar.append(
      actionButton('Cancel in-flight loads', () => tree.cancelAll()),
    );
    mountTree(host, tree, 'Files');
    tree.setSnapshot(server.read('root'));
  },
};

export default example;