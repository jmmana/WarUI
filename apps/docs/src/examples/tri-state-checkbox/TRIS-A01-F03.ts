import { action, triStateExample } from '../../lib/tri-state-example.js';

export default triStateExample(
  {
    featureId: 'TRIS-A01-F03',
    title: 'Controlled and uncontrolled state',
    description:
      'Toggle controlled mode to see whether the application or checkbox owns the state.',
    expectedBehavior:
      'Toggle controlled mode to see whether the application or checkbox owns the state.',
    controls: [
      {
        name: 'controlled',
        label: 'Control from the application',
        type: 'checkbox',
        default: true,
      },
    ],
    api: [
      {
        kind: 'member',
        name: 'state, defaultState',
        description:
          'Toggle controlled mode to see whether the application or checkbox owns the state.',
      },
    ],
  },
  (control, target, values, refresh) => {
    control.defaultState = 'indeterminate';
    if (values.controlled) control.state = 'indeterminate';
    action(target, 'Set checked', () => {
      control.setState('checked');
      refresh();
    });
  },
);
