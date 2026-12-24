import { formExample } from '../../lib/multi-select-form-example.js';

export default formExample({
  id: 'MULT-A15-F02',
  title: 'Submission Format Strategies',
  expected:
    'repeat sends one entry per value, delimited one text joined with submitDelimiter, json one JSON array.',
  markup: [['name', 'tags'], ['submit-format', 'delimited'], ['submit-delimiter', ';']],
  setup({ form, field, select, input, button, show, entries }) {
    const tags = field('Tags', ['a', 'b', 'c', 'd, e']);
    tags.name = 'tags';
    tags.value = ['a', 'b', 'c'];
    select('submitFormat', ['repeat', 'delimited', 'json'], (value) => {
      tags.submitFormat = value as 'repeat' | 'delimited' | 'json';
    });
    input('submitDelimiter', ',', (value) => (tags.submitDelimiter = value));
    const submit = button('Submit', () => {}, 'submit');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      show(entries());
    });
    form.append(tags, submit);
  },
});
