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
  'SELE-A09-F12',
  'Placeholder Template',
  'A placeholder can be a template; it returns when the value is cleared.',
  {
    attributes: [
      ['label', 'Topic'],
      ['placeholder', 'Pick a topic'],
      ['clearable', true],
    ],
    options: topics,
    props: { renderPlaceholder: () => '🔍 Search a topic…' },
    actions: {
      'plain string': (el) => (el.renderPlaceholder = undefined),
      select: (el) => el.setValue('Design'),
      clear: (el) => el.clear(),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
