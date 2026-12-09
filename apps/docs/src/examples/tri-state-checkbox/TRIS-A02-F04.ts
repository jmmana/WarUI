import { triStateGroupExample } from '../../lib/tri-state-group-example.js';

export default triStateGroupExample(
  {
    featureId: 'TRIS-A02-F04',
    title: 'Nested hierarchy',
    description:
      'Change a leaf, branch or root to see state propagate across levels.',
    expectedBehavior:
      'Change a leaf, branch or root to see state propagate across levels.',
    controls: [],
    api: [
      {
        kind: 'member',
        name: 'WarTriStateGroup',
        description:
          'Change a leaf, branch or root to see state propagate across levels.',
      },
    ],
  },
  'nested',
);
