import { dataviewExample } from '../../lib/data-view-example.js';

export default dataviewExample({
  id: 'DATA-A08-F03',
  title: 'Popup editor dialog',
  expected:
    'beginEdit opens a modal dialog with every editable field; Save emits one commit with all changed fields, Cancel closes with reason cancel.',
  controls: [],
  attributes: () => [['layout', 'list']],
  setup(element, _values, log, button) {
    element.fieldMap = { title: 'name', subtitle: 'role' };
    element.keyField = 'id';
    element.editing = {
      editMode: 'dialog',
      editableFields: ['name', 'role'],
      formFields: [
        { field: 'name', label: 'Name' },
        { field: 'role', label: 'Role' },
      ],
    };
    element.addEventListener('war-edit-commit', (event) =>
      log(
        `changed: ${Object.keys((event as CustomEvent).detail.changes).join(', ')}`,
      ),
    );
    element.addEventListener('war-editor-close', (event) =>
      log(`closed: ${(event as CustomEvent).detail.reason}`),
    );
    element.data = Array.from({ length: 8 }, (_, id) => ({
      id,
      name: `Person ${id + 1}`,
      role: 'Engineer',
    }));
    button('Edit person 3', () => element.beginEdit(2));
  },
});
