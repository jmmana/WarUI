import { action, triStateExample } from '../../lib/tri-state-example.js';

export default triStateExample(
  {
    featureId: 'TRIS-A01-F09',
    title: 'Reset state',
    description:
      'Change the checkbox and reset the form to restore its initial mixed state.',
    expectedBehavior:
      'Change the checkbox and reset the form to restore its initial mixed state.',
    controls: [],
    api: [
      {
        kind: 'member',
        name: 'reset, formResetCallback',
        description:
          'Change the checkbox and reset the form to restore its initial mixed state.',
      },
    ],
  },
  (control, target, _values, refresh) => {
    const form = target.ownerDocument.createElement('form');
    target.prepend(form);
    form.append(control);
    control.defaultState = 'indeterminate';
    action(target, 'Reset form', () => {
      form.reset();
      refresh();
    });
    action(target, 'Reset to unchecked', () => {
      control.reset('unchecked');
      refresh();
    });
  },
);
