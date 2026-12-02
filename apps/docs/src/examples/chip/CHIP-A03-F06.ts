import {
  chipGroup,
  chipsOf,
  groupExample,
  groupWithChipsSource,
} from '../../lib/chip-example.js';

const labels = [
  'Design',
  'Engineering',
  'Research',
  'Marketing',
  'Support',
  'Finance',
];

export default groupExample(
  {
    featureId: 'CHIP-A03-F06',
    title: 'Collapse with more counter',
    description:
      'max-visible shows the first chips and a +N button that expands the rest. A limit equal to the chip count shows no button; 0 or an invalid value means no limit.',
    expectedBehavior:
      'Moving the slider changes how many chips show; +N expands all chips and Show less collapses them.',
    controls: [
      {
        name: 'maxVisible',
        label: 'Max visible',
        type: 'number',
        default: 3,
        min: 0,
        max: 8,
      },
    ],
    render(target, { maxVisible }) {
      const doc = target.ownerDocument;
      const group = chipGroup(doc, '', [
        ['label', 'Teams'],
        ['max-visible', String(maxVisible)],
      ]);
      group.append(...chipsOf(doc, labels));
      target.append(group);
    },
  },
  (frame) =>
    groupWithChipsSource(frame, labels, [
      ['label', 'Teams'],
      ['max-visible', '3'],
    ]),
);
