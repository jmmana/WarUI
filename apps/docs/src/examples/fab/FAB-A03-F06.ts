import {
  check,
  choice,
  fabExample,
  mountStage,
  placedSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A03-F06',
    title: 'Multiple FABs and stacking',
    description:
      'FABs that share a group and a position stack with a gap instead of overlapping. priority decides the order (higher is closest to the corner); equal priorities keep document order.',
    expectedBehavior:
      'Three FABs line up in a column in priority order; without a group they overlap.',
    controls: [
      check('group', 'Stack in a group', true),
      choice('group-gap', 'Gap (px)', '12', ['4', '12', '24']),
    ],
    render(target, values) {
      const group: [string, string | true][] = values.group
        ? [
            ['group', 'actions'],
            ['group-gap', String(values['group-gap'])],
          ]
        : [];
      mountStage(target, [['position', 'bottom-end'], ...group], {
        fabs: [
          [['label', 'Help']],
          [
            ['label', 'Chat'],
            ['priority', '2'],
          ],
          [['label', 'Add']],
        ],
      });
    },
  },
  (frame) =>
    placedSource(frame, [
      ['position', 'bottom-end'],
      ['group', 'actions'],
      ['priority', '2'],
    ]),
);
