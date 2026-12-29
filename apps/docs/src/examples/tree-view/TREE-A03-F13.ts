import { check } from '../../lib/element-example.js';
import { createExpandExample } from '../../lib/tree-view-expand-example.js';

export default createExpandExample({
  featureId: 'TREE-A03-F13',
  title: 'Children on demand',
  description: 'A folder asks for its children when it first opens.',
  expectedBehavior:
    'It shows loading, then children, "Empty" or an error with Retry.',
  script:
    'tree.loadChildren = (node, { signal }) => api.list(node.id, { signal });',
  items: () => [
    { id: 'photos', label: 'Photos', hasChildren: true },
    { id: 'music', label: 'Music', hasChildren: true },
  ],
  controls: [
    {
      name: 'latency',
      label: 'Latency (ms)',
      type: 'number',
      default: 600,
      min: 0,
      max: 3000,
    },
    {
      name: 'failure',
      label: 'Failure rate (%)',
      type: 'number',
      default: 0,
      min: 0,
      max: 100,
    },
    check('empty', 'Return empty'),
    check('abort', 'Abort on collapse', true),
  ],
  properties: (values) => ({
    abortOnCollapse: values.abort === true,
    loadChildren: (node, { signal }) =>
      new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          if (Math.random() * 100 < Number(values.failure))
            reject(new Error('The server did not answer.'));
          else
            resolve(
              values.empty
                ? []
                : [{ id: `${String(node.id)}/1`, label: 'First file' }],
            );
        }, Number(values.latency));
        signal.addEventListener('abort', () => clearTimeout(timer));
      }),
  }),
  actions: () => ({
    'Reload Photos': (tree) => void tree.reloadChildren('photos'),
    'Retry Photos': (tree) => tree.retryLoad('photos'),
    loadingKeys: (tree) => tree.loadingKeys,
  }),
});
