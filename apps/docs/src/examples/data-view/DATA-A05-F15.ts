import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A05-F15',
  title: 'Nested sub-items with tree-style expansion',
  expected:
    'Items with children show an expand control. Flat parent ids and nested children render the same tree.',
  controls: [choice('mode', 'Data shape', 'flat', ['flat', 'nested'])],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    if (values.mode === 'nested') {
      element.treeData = { childrenField: 'children', lines: true };
      element.data = [
        {
          id: 1,
          name: 'Platform',
          children: [
            { id: 2, name: 'API', children: [{ id: 3, name: 'Auth' }] },
            { id: 4, name: 'Web' },
          ],
        },
        { id: 5, name: 'Mobile' },
      ];
      return;
    }
    element.treeData = {
      idField: 'id',
      parentIdField: 'parentId',
      lines: true,
    };
    element.data = [
      { id: 1, name: 'Platform', parentId: null },
      { id: 2, name: 'API', parentId: 1 },
      { id: 3, name: 'Auth', parentId: 2 },
      { id: 4, name: 'Web', parentId: 1 },
      { id: 5, name: 'Mobile', parentId: null },
    ];
  },
});
