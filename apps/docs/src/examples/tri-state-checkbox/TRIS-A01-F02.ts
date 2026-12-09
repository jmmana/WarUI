import { triStateExample } from '../../lib/tri-state-example.js';

export default triStateExample(
  {
    featureId: 'TRIS-A01-F02',
    title: 'Cycling order',
    description:
      'Choose a cycle and activate the checkbox repeatedly to see the order wrap.',
    expectedBehavior:
      'Choose a cycle and activate the checkbox repeatedly to see the order wrap.',
    controls: [
      {
        name: 'two',
        label: 'Use a two-state cycle',
        type: 'checkbox',
        default: false,
      },
    ],
    api: [
      {
        kind: 'member',
        name: 'cycleOrder',
        description:
          'Choose a cycle and activate the checkbox repeatedly to see the order wrap.',
      },
    ],
  },
  (control, _target, values) => {
    control.cycleOrder = values.two
      ? ['unchecked', 'checked']
      : ['unchecked', 'checked', 'indeterminate'];
  },
);
