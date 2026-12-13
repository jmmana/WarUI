import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A08-F02',
  title: 'Edit triggers and keyboard edit navigation',
  expected:
    'Only the configured trigger opens an editor. F2 or Enter opens one with the key trigger; Tab commits and moves to the next target, Shift+Tab goes back.',
  controls: [
    choice('editTrigger', 'Trigger', 'dblclick', [
      'click',
      'dblclick',
      'key',
      'api',
    ]),
    choice('tabNavigation', 'Tab navigation', 'nextItem', [
      'nextField',
      'nextItem',
      'none',
    ]),
    choice('enterKeyBehavior', 'Enter key', 'commit', [
      'commit',
      'commitAndMoveDown',
    ]),
  ],
  attributes: () => [['layout', 'grid']],
  setup(element, values, log, button) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.editing = {
      editableFields: ['quantity'],
      editorType: { quantity: 'number' },
      editTrigger: values.editTrigger as 'click',
      tabNavigation: values.tabNavigation as 'nextItem',
      enterKeyBehavior: values.enterKeyBehavior as 'commit',
    };
    element.addEventListener('war-edit-start', (event) =>
      log(`edit start ${String((event as CustomEvent).detail.key)}`),
    );
    element.data = Array.from({ length: 20 }, (_, id) => ({
      id,
      name: `Stock ${id + 1}`,
      quantity: id * 3,
    }));
    button('beginEdit on item 5', () => element.beginEdit(4, 'quantity'));
  },
});
