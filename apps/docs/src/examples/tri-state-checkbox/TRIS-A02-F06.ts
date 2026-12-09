import { triStateGroupExample } from '../../lib/tri-state-group-example.js';

export default triStateGroupExample(
  {
    featureId: 'TRIS-A02-F06',
    title: 'Group totals',
    description: 'Cycle children to update the selected and mixed counts.',
    expectedBehavior: 'Cycle children to update the selected and mixed counts.',
    controls: [],
    api: [
      {
        kind: 'member',
        name: 'getGroupSummary',
        description: 'Cycle children to update the selected and mixed counts.',
      },
    ],
  },
  'summary',
);
