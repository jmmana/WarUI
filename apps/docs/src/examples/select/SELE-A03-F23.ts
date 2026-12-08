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
  'SELE-A03-F23',
  'Add/Remove Animations Respecting Reduced Motion',
  'Chips fade or scale in; nothing moves with reduced motion.',
  {
    attributes: [
      ['label', 'Topics'],
      ['multiple', true],
    ],
    options: topics,
    props: { tagAnimation: 'fade' },
    actions: {
      fade: (el) => (el.tagAnimation = 'fade'),
      scale: (el) => (el.tagAnimation = 'scale'),
      none: (el) => (el.tagAnimation = 'none'),
      'add one': (el) =>
        el.setValue([
          ...(el.getValue() as string[]),
          topics[(el.getValue() as string[]).length],
        ]),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
