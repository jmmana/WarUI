import { triStateGroupExample } from '../../lib/tri-state-group-example.js';

export default triStateGroupExample(
  {
    featureId: 'TRIS-A02-F09',
    title: 'Dynamic children',
    description:
      'Filter the group or change its membership and inspect the recalculated aggregate.',
    expectedBehavior:
      'Filter the group or change its membership and inspect the recalculated aggregate.',
    controls: [],
    api: [
      {
        kind: 'member',
        name: 'setItems, setFilter',
        description:
          'Filter the group or change its membership and inspect the recalculated aggregate.',
      },
    ],
  },
  'dynamic',
);
