import { action, triStateExample } from '../../lib/tri-state-example.js';

export default triStateExample(
  {
    featureId: 'TRIS-A01-F12',
    title: 'Dirty and touched tracking',
    description:
      'Activate the checkbox, move focus away, and clear the dirty flag.',
    expectedBehavior:
      'Activate the checkbox, move focus away, and clear the dirty flag.',
    controls: [],
    api: [
      {
        kind: 'member',
        name: 'dirty, touched, markAsTouched, markAsPristine',
        description:
          'Activate the checkbox, move focus away, and clear the dirty flag.',
      },
    ],
  },
  (control, target, _values, refresh) => {
    action(target, 'Mark pristine', () => {
      control.markAsPristine();
      refresh();
    });
    action(target, 'Mark touched', () => {
      control.markAsTouched();
      refresh();
    });
  },
);
