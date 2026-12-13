import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { createFormField } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A13-F13',
  title: 'Form-library integration',
  expected:
    'Selection drives the form value, blur marks touched and validity follows min and max.',
  controls: [
    check('required', 'Required', true),
    check('disabled', 'Disabled', false),
  ],
  setup(list, values, log, button) {
    void values;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(20);
    list.selectionMode = 'multiple';
    const field = createFormField({
      required: !!values.required,
      minSelected: 1,
      maxSelected: 3,
    });
    field.setDisabled(!!values.disabled);
    list.addEventListener('war-selection-change', () => {
      field.setValue(list.selectedKeys);
      log(JSON.stringify(field.snapshot()));
    });
    button('Blur', () => {
      field.blur();
      log(JSON.stringify(field.snapshot()));
    });
    button('Reset', () => {
      field.reset();
      log(JSON.stringify(field.snapshot()));
    });
  },
});
