import { triStateGroupExample } from '../../lib/tri-state-group-example.js';

export default triStateGroupExample(
  {
    featureId: 'TRIS-A02-F01',
    title: 'Automatic parent state',
    description:
      'Activate child checkboxes and inspect the aggregated parent state.',
    expectedBehavior:
      'Activate child checkboxes and inspect the aggregated parent state.',
    controls: [],
    api: [
      {
        kind: 'member',
        name: 'deriveStateFromChildren',
        description:
          'Activate child checkboxes and inspect the aggregated parent state.',
      },
    ],
  },
  'default',
);
