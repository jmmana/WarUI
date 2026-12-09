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
  'SELE-A09-F11',
  "Overflow Summary Template ('+N more')",
  'The +N button takes a template that receives the hidden options.',
  {
    attributes: [
      ['label', 'Topics'],
      ['multiple', true],
    ],
    options: topics,
    props: { value: topics, maxTags: 3 },
    actions: {
      'max 1': (el) => (el.maxTags = 1),
      'max 3': (el) => (el.maxTags = 3),
      custom: (el) => (el.renderOverflow = (n: number) => `and ${n} others`),
      responsive: (el) => (el.responsiveTags = true),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
