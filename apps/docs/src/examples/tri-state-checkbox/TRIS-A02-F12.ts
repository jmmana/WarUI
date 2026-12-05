import { triStateGroupExample } from '../../lib/tri-state-group-example.js';

export default triStateGroupExample(
  {
    featureId: 'TRIS-A02-F12',
    title: 'Group change payload',
    description:
      'Change a selection to inspect ordered selected and mixed identifiers.',
    expectedBehavior:
      'Change a selection to inspect ordered selected and mixed identifiers.',
    controls: [],
    api: [
      {
        kind: 'member',
        name: 'war-tri-state-checkbox-group-change',
        description:
          'Change a selection to inspect ordered selected and mixed identifiers.',
      },
    ],
  },
  'event',
);
