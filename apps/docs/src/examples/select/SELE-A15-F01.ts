import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A15-F01',
  title: 'Native form submission',
  description:
    'The value is submitted under its name and required blocks empty submits.',
  attributes: [
    ['name', 'fruit'],
    ['required', true],
  ],
  setup(element, target) {
    const doc = target.ownerDocument;
    const form = doc.createElement('form');
    const submit = doc.createElement('button');
    submit.textContent = 'Submit';
    const result = doc.createElement('output');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = new FormData(form).get('fruit');
      result.textContent = `fruit=${String(value)}`;
    });
    form.append(element, submit, result);
    target.prepend(form);
  },
});
