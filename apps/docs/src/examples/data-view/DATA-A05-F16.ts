import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A05-F16',
  title: 'Lazy-loaded tree children',
  expected:
    'Expanding a node loads its children once and caches them. A failure shows Retry, and collapsing a loading node aborts the request.',
  controls: [check('fail', 'Simulate a failure', false)],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.treeData = {
      idField: 'id',
      parentIdField: 'parentId',
      hasChildrenField: 'lazy',
      loadChildren: (item, { signal }) =>
        new Promise((resolve, reject) => {
          const timer = setTimeout(() => {
            if (values.fail === true) reject(new Error('Mock failure'));
            else
              resolve(
                [1, 2, 3].map((n) => ({
                  id: `${String(item.id)}.${n}`,
                  name: `${String(item.name)} ${n}`,
                })),
              );
          }, 400);
          signal.addEventListener('abort', () => clearTimeout(timer));
        }),
    };
    element.data = [
      { id: 'a', name: 'Region A', parentId: null, lazy: true },
      { id: 'b', name: 'Region B', parentId: null, lazy: true },
    ];
  },
});
