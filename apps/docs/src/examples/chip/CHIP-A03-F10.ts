import {
  check,
  chipGroup,
  chipsOf,
  groupExample,
  groupWithChipsSource,
} from '../../lib/chip-example.js';

const labels = ['Design', 'Engineering', 'Research'];

export default groupExample(
  {
    featureId: 'CHIP-A03-F10',
    title: 'Loading and skeleton chips',
    description:
      'While loading is set the group shows placeholder chips (loading-count, default 3) and is marked busy with a screen-reader status. Animation stops under reduced motion.',
    expectedBehavior:
      'Turning loading on swaps the chips for skeletons; turning it off restores the chips.',
    controls: [
      check('loading', 'Loading', true),
      {
        name: 'count',
        label: 'Skeleton count',
        type: 'number',
        default: 3,
        min: 0,
        max: 8,
      },
    ],
    render(target, { loading, count }) {
      const doc = target.ownerDocument;
      const group = chipGroup(doc, '', [
        ['label', 'Topics'],
        ['loading-count', String(count)],
      ]);
      if (loading) group.setAttribute('loading', '');
      group.append(...chipsOf(doc, labels));
      target.append(group);
    },
  },
  (frame) =>
    groupWithChipsSource(frame, labels, [
      ['label', 'Topics'],
      ['loading', true],
      ['loading-count', '3'],
    ]),
);
