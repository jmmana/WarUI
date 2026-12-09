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
  'SELE-A03-F09',
  'Responsive Auto-Fit Overflow',
  'Only the chips that fit on one line are shown, the rest become +N.',
  {
    attributes: [
      ['label', 'Topics'],
      ['multiple', true],
    ],
    options: topics,
    props: { value: topics, responsiveTags: true },
    setup: (el) => (el.style.inlineSize = '26rem'),
    actions: {
      narrow: (el) => (el.style.inlineSize = '16rem'),
      wide: (el) => (el.style.inlineSize = '40rem'),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
