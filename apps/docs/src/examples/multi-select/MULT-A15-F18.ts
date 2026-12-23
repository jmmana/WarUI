import { formExample } from '../../lib/multi-select-form-example.js';

export default formExample({
  id: 'MULT-A15-F18',
  title: 'Creatable Values and Orphan Value Validation',
  expected:
    'Typing "Hello World" and Enter shows an error and creates no chip. The stale value is flagged when allowOrphans is off.',
  markup: [
    ['creatable', true],
    ['create-pattern', '^[a-z]{2,20}$'],
    ['create-max-length', '20'],
    ['allow-orphans', 'false'],
  ],
  setup({ form, field, input, checkbox, button, show, entries }) {
    const tags = field('Tags', ['news', 'sport']);
    tags.name = 'tags';
    tags.creatable = true;
    tags.createPattern = '^[a-z]{2,20}$';
    tags.createMaxLength = 20;
    tags.allowOrphans = false;
    tags.errorMessages = { pattern: 'Tags must be lowercase without spaces.' };
    tags.value = ['news', 'Old Tag'];
    tags.markAsTouched();
    input('pattern', '^[a-z]{2,20}$', (v) => {
      try {
        new RegExp(v, 'u');
        tags.createPattern = v;
      } catch {
        show('not a regular expression yet');
      }
    });
    checkbox('allowOrphans', false, (on) => (tags.allowOrphans = on));
    const submit = button('Submit', () => {}, 'submit');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      show(entries());
    });
    form.append(tags, submit);
  },
});
