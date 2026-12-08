import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A05-F03',
  'Form integration and value',
  'The selection posts with the form under its name.',
  {
    attributes: [
      ['label', 'Toppings'],
      ['multiple', true],
      ['name', 'topping'],
      ['value', 'apple,cherry'],
    ],
    setup: ({ s, stage, doc, log, el }) => {
      const form = doc.createElement('form');
      stage.append(form);
      form.append(s, el('button', 'Submit', { type: 'submit' }));
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        log(new FormData(form).getAll('topping'));
      });
    },
    code: "const form = doc.createElement('form');\nstage.append(form);\nform.append(s, el('button', 'Submit', { type: 'submit' }));\nform.addEventListener('submit', (event) => { event.preventDefault(); log(new FormData(form).getAll('topping')); });",
  },
);
