import { triStateGroupExample } from '../../lib/tri-state-group-example.js';

export default triStateGroupExample(
  {
    featureId: 'TRIS-A02-F07',
    title: 'Select and clear all',
    description:
      'Use the bulk-action buttons and inspect the updated parent state.',
    expectedBehavior:
      'Use the bulk-action buttons and inspect the updated parent state.',
    controls: [],
    api: [
      {
        kind: 'member',
        name: 'selectAll, clearAll',
        description:
          'Use the bulk-action buttons and inspect the updated parent state.',
      },
    ],
  },
  'actions',
);
