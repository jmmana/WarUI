import { formExample } from '../../lib/multi-select-form-example.js';

const users = [
  { id: 7, email: 'ana@example.com', name: 'Ana' },
  { id: 8, email: 'ben@example.com', name: 'Ben' },
  { id: 9, email: 'eva@example.com', name: 'Eva' },
];

export default formExample({
  id: 'MULT-A15-F17',
  title: 'Value Mapping for Object Options',
  expected: 'The form receives the ids, or the emails after switching; the chips keep the names.',
  markup: [['name', 'users'], ['value-field', 'id'], ['label-field', 'name']],
  setup({ form, field, select, button, show, entries }) {
    const picker = field('Users', users);
    picker.name = 'users';
    picker.labelField = 'name';
    picker.valueField = 'id';
    picker.value = [7, 8];
    select('valueField', ['id', 'email'], (key) => {
      const chosen = picker.getSelectedItems() as typeof users;
      picker.valueField = key;
      picker.value = chosen.map((user) => user[key as 'id' | 'email']);
    });
    const submit = button('Submit', () => {}, 'submit');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      show({ entries: entries(), items: picker.getSelectedItems() });
    });
    form.append(picker, submit);
  },
});
