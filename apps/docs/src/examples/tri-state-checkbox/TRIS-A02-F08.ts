import { triStateGroupExample } from '../../lib/tri-state-group-example.js';

export default triStateGroupExample(
  {
    featureId: 'TRIS-A02-F08',
    title: 'Invert selection',
    description:
      'Invert the selection to flip checked and unchecked items and resolve mixed items.',
    expectedBehavior:
      'Invert the selection to flip checked and unchecked items and resolve mixed items.',
    controls: [],
    api: [
      {
        kind: 'member',
        name: 'invertSelection',
        description:
          'Invert the selection to flip checked and unchecked items and resolve mixed items.',
      },
    ],
  },
  'actions',
);
