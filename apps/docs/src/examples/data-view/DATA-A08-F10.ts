import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A08-F10',
  title: 'Undo and redo',
  expected:
    'Edits, creates and deletes are recorded. Ctrl+Z and Ctrl+Y or the buttons step through history; a new action discards the redo branch.',
  controls: [
    choice('historyLimit', 'History limit', '50', ['5', '50', '1000']),
    choice('clearOnSave', 'Clear history on save', 'off', ['on', 'off']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.editing = {
      editableFields: ['name'],
      undoRedo: true,
      historyPanel: true,
      historyLimit: Number(values.historyLimit),
      clearHistoryOnSave: values.clearOnSave === 'on',
    };
    element.addEventListener('war-history-change', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    element.data = Array.from({ length: 8 }, (_, id) => ({
      id,
      name: `Item ${id + 1}`,
    }));
    button('Delete first', () => element.deleteItems([0]));
    button('clearHistory()', () => element.clearHistory());
  },
});
