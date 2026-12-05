import { triStateGroupExample } from '../../lib/tri-state-group-example.js';

export default triStateGroupExample(
  {
    featureId: 'TRIS-A02-F11',
    title: 'Mixed parent action',
    description:
      'Choose whether activating a mixed parent checks or clears its children.',
    expectedBehavior:
      'Choose whether activating a mixed parent checks or clears its children.',
    controls: [
      {
        name: 'clear',
        label: 'Clear children when parent is mixed',
        type: 'checkbox',
        default: false,
      },
    ],
    api: [
      {
        kind: 'member',
        name: 'indeterminateAction',
        description:
          'Choose whether activating a mixed parent checks or clears its children.',
      },
    ],
  },
  'default',
  (values) => ({
    indeterminateAction: values.clear ? 'uncheck-all' : 'check-all',
  }),
);
