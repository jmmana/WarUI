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
  'Operations',
  'Sales',
];

export default groupExample(
  {
    featureId: 'CHIP-A03-F04',
    title: 'Chip group wrapping',
    description:
      'A chip group wraps its chips over several lines with spacing tokens. Document order is kept, and the layout mirrors in right-to-left text.',
    expectedBehavior:
      'Narrowing the width moves chips to new lines without changing their order.',
    controls: [
      {
        name: 'width',
        label: 'Width (rem)',
        type: 'number',
        default: 24,
        min: 6,
        max: 40,
      },
    ],
    render(target, { width }) {
      const doc = target.ownerDocument;
      const group = chipGroup(doc, '', [['label', 'Teams']]);
      group.style.maxInlineSize = `${Number(width) || 24}rem`;
      group.append(...chipsOf(doc, labels));
      target.append(group);
    },
  },
  (frame) =>
    groupWithChipsSource(frame, labels.slice(0, 4), [['label', 'Teams']]),
);
