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
  'Legal',
  'People',
  'Security',
  'Data',
];

export default groupExample(
  {
    featureId: 'CHIP-A03-F05',
    title: 'Single-line scroller',
    description:
      'With scrollable the chips stay on one line and scroll horizontally. Fades and arrow buttons appear only on the sides that hide chips; touch swipes and keyboard focus scroll natively, and the arrows follow the text direction.',
    expectedBehavior:
      'A narrow width shows an arrow and a fade on the hidden side; the arrows scroll by a page.',
    controls: [
      {
        name: 'width',
        label: 'Width (rem)',
        type: 'number',
        default: 18,
        min: 6,
        max: 40,
      },
    ],
    render(target, { width }) {
      const doc = target.ownerDocument;
      const group = chipGroup(doc, '', [
        ['label', 'Teams'],
        ['scrollable', true],
      ]);
      group.style.maxInlineSize = `${Number(width) || 18}rem`;
      group.append(...chipsOf(doc, labels));
      target.append(group);
    },
  },
  (frame) =>
    groupWithChipsSource(frame, labels.slice(0, 4), [
      ['label', 'Teams'],
      ['scrollable', true],
    ]),
);
