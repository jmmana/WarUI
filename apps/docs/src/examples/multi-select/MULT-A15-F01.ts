import { formExample } from '../../lib/multi-select-form-example.js';

const picked = ['design', 'music'];

export default formExample({
  id: 'MULT-A15-F01',
  title: 'Native Form Submission with Name',
  expected:
    'Submit lists one "interests" entry per selected value, in selection order. A new name renames every entry; clearing the selection removes them.',
  markup: [['name', 'interests']],
  setup({ form, field, input, checkbox, button, show, entries }) {
    const interests = field('Interests', ['design', 'music', 'sport', 'travel']);
    interests.name = 'interests';
    interests.value = picked;
    input('name', 'interests', (name) => (interests.name = name));
    checkbox('preselection', true, (on) => (interests.value = on ? picked : []));
    const submit = button('Submit', () => {}, 'submit');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      show(entries());
    });
    form.append(interests, submit);
  },
});
