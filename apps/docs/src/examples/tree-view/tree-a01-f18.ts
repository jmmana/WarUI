import type { Example } from '../../lib/examples';
import {
  actionButton,
  coreSources,
  createDemoTree,
  createServer,
  mountTree,
  type DataChangeEvent,
  type DemoNode,
} from '../../lib/tree-demo';

const code = `import { TreeData } from '@warlockcode/warui-core';

// tree: a lazy TreeData, see the lazy loading example
const diff = await tree.reloadNode('alpha/dir1', { recursive: true, concurrency: 2 });
console.log(diff.added, diff.removed, diff.updated);`;

const example: Example = {
  featureId: 'TREE-A01-F18',
  title: 'Subtree reload with identity preservation',
  description:
    'reloadNode(key) runs the loader for one branch and reconciles the result with its current children. Expanded descendants that still exist stay open.',
  expectedBehavior:
    'Only the targeted branch refreshes, and expanded descendants that still exist stay open. Descendants can optionally be reloaded recursively.',
  status: 'experimental',
  api: [
    {
      kind: 'method',
      name: 'reloadNode',
      type: '(key, { recursive?, concurrency? }) => Promise<DataDiff>',
      description: 'Reloads one branch and resolves with the diff.',
    },
    {
      kind: 'option',
      name: 'loadChildren',
      type: '(item, { signal }) => Promise<T[]>',
      description: 'The loader that reloadNode runs again.',
    },
    {
      kind: 'event',
      name: 'dataChange',
      type: 'DataChangeEvent<T>',
      description: "Fires with cause 'lazyLoad' and the parentKey of the branch.",
    },
  ],
  controls: [
    {
      name: 'recursive',
      label: 'Reload expanded descendants too',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: coreSources(code),
  async render(target, values) {
    target.replaceChildren();
    const net = { latency: 0, failureRate: 0 };
    const server = createServer();
    const tree = createDemoTree(server, net);
    const toolbar = document.createElement('div');
    const host = document.createElement('div');
    const pre = document.createElement('pre');
    const out = document.createElement('code');
    pre.tabIndex = 0;
    pre.setAttribute('aria-label', 'Last reload diff');
    pre.append(out);
    out.textContent = 'No reload yet.';
    target.append(toolbar, host, pre);

    const view = mountTree(host, tree, 'Files');
    tree.setSnapshot(server.read('root'));
    await tree.expand('alpha');
    await tree.expand('alpha/dir1');
    await tree.expand('alpha/dir1/dir1');
    net.latency = 300;

    tree.on('dataChange', (event: DataChangeEvent<DemoNode>) => {
      out.textContent = JSON.stringify(event, null, 2);
    });

    toolbar.append(
      actionButton('Mutate the server branch', () => server.mutate('alpha/dir1')),
      actionButton('Reload the focused node', () => {
        const key = view.focusedKey() ?? 'alpha/dir1';
        if (!tree.get(key)?.item.folder) return;
        tree
          .reloadNode(key, {
            recursive: values.recursive === true,
            concurrency: 2,
          })
          .catch(() => undefined);
      }),
    );
  },
};

export default example;