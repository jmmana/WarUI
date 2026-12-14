import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F18',
  title: 'Selection-aware context menu',
  expected:
    'Right-clicking a selected item acts on the whole selection; right-clicking another item selects it first. Shift+F10 opens the menu at the focused item.',
  controls: [
    choice(
      'contextMenuTargetPolicy',
      'Target policy',
      'selection-if-included',
      ['selection-if-included', 'always-target'],
    ),
    choice('reuseBulkActions', 'Reuse bulk actions', 'off', ['on', 'off']),
  ],
  attributes: () => [['layout', 'grid']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = 'multiple';
    element.selectionOptions = {
      defaultSelectedKeys: [1, 2, 3],
      contextMenuTargetPolicy: values.contextMenuTargetPolicy as
        'selection-if-included' | 'always-target',
      reuseBulkActions: values.reuseBulkActions === 'on',
      bulkActions: [{ id: 'archive', label: 'Archive' }],
      contextMenuItems: [
        { id: 'open', label: 'Open', singleOnly: true },
        { id: 'rename', label: 'Rename', singleOnly: true },
        { id: 'move', label: 'Move' },
        { id: 'delete', label: 'Delete' },
      ],
      onContextMenu: (id, keys) => log(`${id} on ${keys.length} items`),
    };
    element.data = Array.from({ length: 40 }, (_, id) => ({
      id,
      name: `File ${id + 1}`,
    }));
  },
});
