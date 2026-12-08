import { selectDemo, later } from '../../lib/select-demo-kit.js';

const people: Record<string, string> = {
  '9812': 'Ada Park',
  '4417': 'Grace Hu',
};

export default selectDemo(
  'SELE-A04-F22',
  'Resolving Labels for Unloaded Values',
  'The value is not in the options; resolveValue fetches its label before the list is ever opened.',
  {
    attributes: [['label', 'Assignee']],
    options: [],
    props: {
      value: '9812',
      resolveValue: (value: unknown) =>
        later({ value, label: people[String(value)] ?? 'Unknown' }, 900),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Resolve 4417': (el) => (el.value = '4417'),
      'Resolve 9812': (el) => (el.value = '9812'),
    },
  },
);
