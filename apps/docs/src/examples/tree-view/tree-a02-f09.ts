import type { Example } from '../../lib/examples';
import {
  addButton,
  delay,
  frameworkSources,
  makeItems,
  mountTree,
  num,
  toolbar,
} from '../../lib/tree-lazy-demo';

const source = `const model = new TreeModel(
  [{ name: 'Projects', lazy: true }],
  {
    children: 'kids',
    label: 'name',
    hasLazyChildren: (item) => item.lazy === true,
    loadTimeout: 3000, // 0 or unset: wait indefinitely
    // Optional: only a silent stream times out.
    // loadTimeoutMode: 'idle',
    // A returned number overrides loadTimeout for that node (0 disables).
    nodeLoadTimeout: (node) => (node.depth >= 1 ? 8000 : undefined),
    loadChildren: (item, signal) => legacyApi.children(item, { signal }),
    onLoadError: ({ node, reason }) => {
      if (reason === 'timeout') showToast('Took too long: ' + node.label);
    },
  },
);
model.expand('0');
// model.loadState('0') -> { state: 'error', reason: 'timeout', partial: false }`;

const example: Example = {
  featureId: 'TREE-A02-F09',
  title: 'TreeView loader timeout',
  description:
    'A configurable timeout, per tree or per node, aborts loads that take too long and moves them to a retryable error state with the reason timeout.',
  expectedBehavior:
    'A hanging load is aborted at the timeout (the log shows the server abort), and the error row reads "Took too long" with Retry. Turning the timeout off waits indefinitely. The per-node override gives deeper nodes more time.',
  status: 'experimental',
  api: [
    {
      kind: 'property',
      name: 'loadTimeout',
      type: 'number (ms)',
      description: 'Fails a load that takes longer. 0 or unset: no timeout.',
    },
    {
      kind: 'property',
      name: 'nodeLoadTimeout',
      type: '(node) => number | undefined',
      description: 'Overrides loadTimeout for a node. 0 disables the timeout for it.',
    },
    {
      kind: 'property',
      name: 'loadTimeoutMode',
      type: "'total' | 'idle'",
      description: 'total covers the whole load (default); idle restarts the timer on each streamed emission.',
    },
    {
      kind: 'event',
      name: 'onLoadError',
      type: "{ node, error, reason: 'timeout' | 'loader', partial }",
      description: 'The reason tells timeouts apart from loader rejections.',
    },
    {
      kind: 'class',
      name: 'TreeLoadTimeoutError',
      type: 'Error { timeoutMs }',
      description: 'The error stored for a timed-out node.',
    },
  ],
  controls: [
    { name: 'loadTimeout', label: 'loadTimeout (s, 0 = off)', type: 'number', default: 3, min: 0, max: 15 },
    { name: 'perNode', label: 'Per-node override for deep nodes (8 s)', type: 'checkbox', default: false },
  ],
  sources: frameworkSources(source),
  render(target, values) {
    const seconds = Math.max(0, num(values.loadTimeout, 3));
    const perNode = values.perNode === true;
    let hangNext = false;
    target.replaceChildren();
    const bar = toolbar(target);
    addButton(bar, 'Make next load hang', () => {
      hangNext = true;
    });
    mountTree(target, (log) => ({
      loadTimeout: seconds * 1000,
      nodeLoadTimeout: (node) => (perNode && node.depth >= 1 ? 8000 : undefined),
      loadChildren: (parent, signal) => {
        signal.addEventListener('abort', () =>
          log(`server: aborted ${parent.name}`),
        );
        // Nodes ending in /3 always hang; the button makes the next load hang once.
        const hang = hangNext || parent.name.endsWith('/3');
        hangNext = false;
        if (hang) {
          log(`server: ${parent.name} will hang`);
          return new Promise<never>(() => undefined);
        }
        return delay(400, signal).then(() => makeItems(parent.name, 4));
      },
      onLoadError: ({ node, reason }) =>
        log(`${node.label}: error (${reason})`),
    }));
  },
};

export default example;