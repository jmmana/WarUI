import { collapseExample } from '../../lib/collapse-example.js';
export default collapseExample(
  'COLL-A04-F10',
  'Form validation state',
  'Submit the form with the required field empty to open the panel.',
  {
    name: 'count',
    label: 'Validation count',
    type: 'number',
    default: 1,
    min: 0,
    max: 6,
  },
  { label: 'Required information' },
  (panel, value, target) => {
    panel.validation = Number(value);
    const form = target.ownerDocument.createElement('form');
    panel.before(form);
    form.append(panel);
    form.onsubmit = (event) => event.preventDefault();
    const submit = target.ownerDocument.createElement('button');
    submit.textContent = 'Submit';
    form.append(submit);
  },
  '<label>Required name <input name="required-name" required></label>',
);
