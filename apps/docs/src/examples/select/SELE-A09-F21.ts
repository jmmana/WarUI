import { selectDemo } from '../../lib/select-demo-kit.js';

const users = [
  {
    value: 'ada',
    label: 'Ada Lovelace',
    description: 'ada@example.com',
    badge: 'Admin',
  },
  {
    value: 'alan',
    label: 'Alan Turing',
    description: 'alan@example.com',
  },
  {
    value: 'grace',
    label: 'Grace Hopper',
    description: 'grace@example.com',
    badge: 'Editor',
  },
  { value: 'linus', label: 'Linus Torvalds', description: 'linus@example.com' },
];

export default selectDemo(
  'SELE-A09-F21',
  'Option Density and Multi-Line Layout',
  'Three densities and one or two line rows.',
  {
    attributes: [['label', 'Person']],
    options: users,
    props: { optionAvatar: 'photo' },
    actions: {
      compact: (el) => (el.density = 'compact'),
      default: (el) => (el.density = 'default'),
      comfortable: (el) => (el.density = 'comfortable'),
      'one line': (el) => (el.optionLayout = 'inline'),
      'two lines': (el) => (el.optionLayout = 'stacked'),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
