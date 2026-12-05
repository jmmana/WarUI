import { triStateExample } from '../../lib/tri-state-example.js';

export default triStateExample(
  {
    featureId: 'TRIS-A01-F06',
    title: 'Skip mixed state',
    description:
      'Start mixed and switch the next state between checked and unchecked.',
    expectedBehavior:
      'Start mixed and switch the next state between checked and unchecked.',
    controls: [
      {
        name: 'unchecked',
        label: 'Resolve to unchecked',
        type: 'checkbox',
        default: false,
      },
    ],
    api: [
      {
        kind: 'member',
        name: 'skipIndeterminateOnClick, indeterminateTargetState',
        description:
          'Start mixed and switch the next state between checked and unchecked.',
      },
    ],
  },
  (control, _target, values) => {
    control.defaultState = 'indeterminate';
    control.skipIndeterminateOnClick = true;
    control.indeterminateTargetState = values.unchecked
      ? 'unchecked'
      : 'checked';
  },
);
