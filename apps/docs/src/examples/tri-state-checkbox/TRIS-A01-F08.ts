import { action, triStateExample } from '../../lib/tri-state-example.js';

export default triStateExample(
  {
    featureId: 'TRIS-A01-F08',
    title: 'Custom form values',
    description:
      'Inspect submitted form data while cycling through the three states.',
    expectedBehavior:
      'Inspect submitted form data while cycling through the three states.',
    controls: [],
    api: [
      {
        kind: 'member',
        name: 'checkedValue, indeterminateValue, uncheckedValue, value',
        description:
          'Inspect submitted form data while cycling through the three states.',
      },
    ],
  },
  (control, target) => {
    const form = target.ownerDocument.createElement('form');
    target.prepend(form);
    form.append(control);
    control.name = 'access';
    control.checkedValue = 'ALL';
    control.indeterminateValue = 'PARTIAL';
    control.uncheckedValue = 'NONE';
    const output = target.ownerDocument.createElement('output');
    target.append(output);
    action(target, 'Read form value', () => {
      output.textContent = String(new FormData(form).get('access'));
    });
  },
);
