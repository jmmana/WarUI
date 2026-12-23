import { formExample } from '../../lib/multi-select-form-example.js';

export default formExample({
  id: 'MULT-A15-F03',
  title: 'Required Validation',
  expected:
    'Submitting while empty is blocked, the field shows the message and receives focus. One selection clears it.',
  markup: [['name', 'locations'], ['required', true]],
  setup({ form, field, checkbox, button, show, entries }) {
    const locations = field('Work locations');
    locations.name = 'locations';
    locations.required = true;
    locations.errorMessages = { required: 'Select at least one option.' };
    checkbox('required', true, (on) => (locations.required = on));
    button('Clear all', () => (locations.value = []));
    const submit = button('Submit', () => {}, 'submit');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      show(entries());
    });
    locations.addEventListener('invalid', () => show('blocked: invalid'));
    form.append(locations, submit);
  },
});
