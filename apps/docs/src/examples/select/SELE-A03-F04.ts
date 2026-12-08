import { selectDemo } from '../../lib/select-demo-kit.js';

const topics = [
  'Accessibility',
  'Design',
  'Testing',
  'Performance',
  'Security',
  'Docs',
];

export default selectDemo(
  'SELE-A03-F04',
  'Chip Size, Shape and Variant Styling',
  'Chip size, shape and variant, plus CSS variables.',
  {
    attributes: [
      ['label', 'Topics'],
      ['multiple', true],
    ],
    options: topics,
    props: { value: topics.slice(0, 3) },
    actions: {
      small: (el) => (el.tagSize = 'sm'),
      large: (el) => (el.tagSize = 'lg'),
      pill: (el) => (el.tagShape = 'pill'),
      square: (el) => (el.tagShape = 'square'),
      outlined: (el) => (el.tagVariant = 'outlined'),
      filled: (el) => (el.tagVariant = 'filled'),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
