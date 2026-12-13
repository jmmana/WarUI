import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A08-F05',
  title: 'Validation rules and messages',
  expected:
    'An invalid commit is blocked, the editor stays open with aria-invalid and a message linked by aria-describedby; validate() runs every rule.',
  controls: [
    choice('validateOn', 'Validate on', 'commit', ['input', 'commit']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.editing = {
      editableFields: ['name', 'age'],
      editorType: { age: 'number' },
      validateOn: values.validateOn as 'commit',
      validators: {
        name: { required: true, minLength: 3 },
        age: { min: 18, max: 99 },
      },
    };
    element.data = Array.from({ length: 6 }, (_, id) => ({
      id,
      name: `Person ${id + 1}`,
      age: 20 + id,
    }));
    button('Edit person 1 age', () => element.beginEdit(0, 'age'));
    button('Commit', () => log(JSON.stringify(element.commitEdit())));
  },
});
