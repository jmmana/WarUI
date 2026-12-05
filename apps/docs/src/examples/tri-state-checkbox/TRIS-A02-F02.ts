import { triStateGroupExample } from '../../lib/tri-state-group-example.js';

export default triStateGroupExample(
  {
    featureId: 'TRIS-A02-F02',
    title: 'Parent cascade',
    description:
      'Toggle cascading and activate the parent to update child states.',
    expectedBehavior:
      'Toggle cascading and activate the parent to update child states.',
    controls: [
      {
        name: 'cascade',
        label: 'Cascade to children',
        type: 'checkbox',
        default: true,
      },
    ],
    api: [
      {
        kind: 'member',
        name: 'cascade',
        description:
          'Toggle cascading and activate the parent to update child states.',
      },
    ],
  },
  'default',
  (values) => ({ cascade: values.cascade === true }),
);
