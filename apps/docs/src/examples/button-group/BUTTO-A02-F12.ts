import {
  check,
  choice,
  valuedGroup,
  valuedSource,
  when,
} from '../../lib/button-group-example.js';
import { buttonGroupExample } from '../../lib/button-group-example.js';

const items = [
  ['Day', 'day'],
  ['Week', 'week'],
  ['Month', 'month'],
] as const;

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A02-F12',
    title: 'Form integration of the value',
    description:
      'The group submits its selected values under its name and validates required.',
    expectedBehavior:
      'Submitting with nothing selected is blocked when required; otherwise the form data lists the selected values.',
    controls: [check('required', 'Required', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = valuedGroup(doc, items, [
        ['label', 'Calendar view'],
        ['mode', 'multiple'],
        ['name', 'view'],
        ...when('required', values.required === true),
      ]);
      const form = doc.createElement('form');
      const result = doc.createElement('output');
      const submit = doc.createElement('button');
      submit.type = 'submit';
      submit.textContent = 'Submit';
      form.append(group, submit, result);
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        result.textContent = `view=${new FormData(form).getAll('view').join(', ')}`;
      });
      target.append(form);
    },
  },
  (frame) =>
    valuedSource(frame, items, [
      ['label', 'Calendar view'],
      ['mode', 'multiple'],
      ['name', 'view'],
      ['required', 'true'],
    ]),
);
