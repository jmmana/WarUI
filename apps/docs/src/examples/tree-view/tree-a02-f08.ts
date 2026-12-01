import type { Example } from '../../lib/examples';
import {
  addButton,
  delay,
  frameworkSources,
  makeItems,
  mountTree,
  num,
  toolbar,
  type DemoTree,
} from '../../lib/tree-lazy-demo';

const source = `const model = new TreeModel(
  [{ name: 'Projects', lazy: true }],
  {
    children: 'kids',
    label: 'name',
    hasLazyChildren: (item) => item.lazy === true,
    cancelOnCollapse: true,
    // The signal aborts on collapse, cancelLoad(id), node removal and dispose().
    loadChildren: (item, signal) =>
      fetch('/api/children?parent=' + item.name, { signal }).then((r) => r.json()),
    onLoadCancelled: ({ node, reason }) => console.log(node.label, reason),
  },
);
model.expand('0');
model.collapse('0'); // aborts the request; the node is idle again
model.cancelLoad('0'); // abort any time (reason 'api')
model.dispose(); // aborts all pending loads (reason 'destroy')`;

const example: Example = {
  featureId: 'TREE-A02-F08',
  title: 'TreeView cancellation on collapse and destroy',
  description:
    'In-flight loads are aborted through an AbortSignal when the node is collapsed, removed, cancelled through the API, or the tree is destroyed. Late results from cancelled requests are ignored.',
  expectedBehavior:
    "Collapsing a loading node with cancelOnCollapse on aborts the request (the log shows 'aborted') and the node returns to idle without an error. With it off, the load continues and the result is cached. Cancel load aborts the focused node at any time; Destroy and recreate aborts everything.",
  status: 'experimental',
  api: [
    {
      kind: 'property',
      name: 'cancelOnCollapse',
      type: 'boolean',
      description: 'Abort the load when its node is collapsed. Default true.',
    },
    {
      kind: 'method',
      name: 'cancelLoad(id)',
      type: 'boolean',
      description: 'Aborts the load of a node with reason api. Returns false when none is in flight.',
    },
    {
      kind: 'method',
      name: 'dispose()',
      description: "Aborts all pending loads with reason 'destroy' and blocks new ones.",
    },
    {
      kind: 'event',
      name: 'onLoadCancelled',
      type: "{ node, reason: 'collapse' | 'api' | 'remove' | 'destroy' }",
      description: 'Fires when a load is cancelled. Cancellation never produces an error state.',
    },
    {
      kind: 'parameter',
      name: 'signal',
      type: 'AbortSignal',
      description: 'Second argument of loadChildren; aborted on cancellation or timeout.',
    },
  ],
  controls: [
    { name: 'cancelOnCollapse', label: 'cancelOnCollapse', type: 'checkbox', default: true },
    { name: 'latency', label: 'Loader latency (ms)', type: 'number', default: 5000, min: 500, max: 15000 },
  ],
  sources: frameworkSources(source),
  render(target, values) {
    const cancelOnCollapse = values.cancelOnCollapse !== false;
    const latency = Math.max(0, num(values.latency, 5000));
    target.replaceChildren();
    const bar = toolbar(target);
    let tree: DemoTree;
    const mount = (): void => {
      tree = mountTree(target, (log) => ({
        cancelOnCollapse,
        loadChildren: (parent, signal) => {
          log(`server: request ${parent.name}`);
          signal.addEventListener('abort', () =>
            log(`server: aborted ${parent.name}`),
          );
          return delay(latency, signal).then(() => {
            log(`server: responded ${parent.name}`);
            return makeItems(parent.name, 5);
          });
        },
        onLoadCancelled: ({ node, reason }) =>
          log(`${node.label}: cancelled (${reason})`),
      }));
    };
    addButton(bar, 'Cancel load (focused node)', () => {
      const id = tree.focusedId();
      if (id) tree.model.cancelLoad(id);
    });
    addButton(bar, 'Destroy and recreate', () => {
      tree.destroy();
      mount();
    });
    mount();
  },
};

export default example;