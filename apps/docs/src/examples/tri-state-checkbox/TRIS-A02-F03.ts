import { triStateGroupExample } from '../../lib/tri-state-group-example.js';

export default triStateGroupExample(
  {
    featureId: 'TRIS-A02-F03',
    title: 'Disabled children',
    description: 'Toggle whether the parent can update a locked child.',
    expectedBehavior: 'Toggle whether the parent can update a locked child.',
    controls: [
      {
        name: 'includeLocked',
        label: 'Include locked child',
        type: 'checkbox',
        default: false,
      },
    ],
    api: [
      {
        kind: 'member',
        name: 'skipDisabledOnCascade',
        description: 'Toggle whether the parent can update a locked child.',
      },
    ],
  },
  'default',
  (values) => ({ skipDisabledOnCascade: values.includeLocked !== true }),
);
