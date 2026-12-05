import { action, triStateExample } from '../../lib/tri-state-example.js';

export default triStateExample(
  {
    featureId: 'TRIS-A01-F04',
    title: 'Indeterminate synchronization',
    description:
      'Set the mixed state through its boolean property or clear it by setting Checked.',
    expectedBehavior:
      'Set the mixed state through its boolean property or clear it by setting Checked.',
    controls: [],
    api: [
      {
        kind: 'member',
        name: 'indeterminate, state',
        description:
          'Set the mixed state through its boolean property or clear it by setting Checked.',
      },
    ],
  },
  (control, target, _values, refresh) => {
    action(target, 'Set mixed', () => {
      control.indeterminate = true;
      refresh();
    });
    action(target, 'Set checked', () => {
      control.state = 'checked';
      refresh();
    });
  },
);
