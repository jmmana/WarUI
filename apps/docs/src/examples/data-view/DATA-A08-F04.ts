import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A08-F04',
  title: 'Form editor in side panel',
  expected:
    'The panel is a labelled region beside the view. Switching items with an unsaved draft fires a cancelable editor-guard event; replace mode adds a Back control.',
  controls: [choice('editMode', 'Mode', 'panel', ['panel', 'replace'])],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.fieldMap = { title: 'name', subtitle: 'role' };
    element.keyField = 'id';
    element.editing = {
      editMode: values.editMode as 'panel',
      editableFields: ['name', 'role'],
      formFields: [
        { field: 'id', label: 'Identifier', readOnly: true },
        { field: 'name', label: 'Name', group: 'Profile' },
        { field: 'role', label: 'Role', group: 'Profile' },
      ],
    };
    element.addEventListener('war-editor-guard', () => log('unsaved draft'));
    element.data = Array.from({ length: 8 }, (_, id) => ({
      id,
      name: `Person ${id + 1}`,
      role: 'Engineer',
    }));
    button('Edit person 1', () => element.beginEdit(0));
    button('Edit person 2', () => element.beginEdit(1));
  },
});
