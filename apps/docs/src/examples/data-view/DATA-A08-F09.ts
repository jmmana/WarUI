import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A08-F09',
  title: 'Batch edit with Save all and Cancel all',
  expected:
    'Edits, creations and deletions are held locally. Save all validates every pending item and sends one change set; failure keeps all changes. Cancel all restores the snapshot.',
  controls: [
    choice('fail', 'Simulate server failure', 'off', ['on', 'off']),
    choice('confirmCancelAll', 'Confirm before cancel all', 'off', [
      'on',
      'off',
    ]),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = 'multiple';
    element.editing = {
      editableFields: ['name'],
      batchEdit: true,
      confirmCancelAll: values.confirmCancelAll === 'on',
      batchSave: () =>
        values.fail === 'on'
          ? Promise.reject(new Error('Server unavailable'))
          : Promise.resolve(),
    };
    element.addEventListener('war-batch-save', () => log('saved'));
    element.addEventListener('war-batch-save-error', () => log('save failed'));
    element.data = Array.from({ length: 20 }, (_, id) => ({
      id,
      name: `Student ${id + 1}`,
    }));
    button('Log getChanges()', () =>
      log(JSON.stringify(element.getChangeSet())),
    );
    button('New student', () => element.addItem());
    button('Delete selected', () => element.deleteItems());
  },
});
