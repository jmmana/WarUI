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
    photo: '/missing.png',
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
  'SELE-A09-F08',
  'Custom Option Template',
  'renderOption draws the content; the option keeps its role and keyboard behaviour.',
  {
    attributes: [['label', 'Person']],
    options: users,
    setup: (el) => {
      const card = (
        _: unknown,
        state: { label: string; selected: boolean },
      ) => {
        const node = el.ownerDocument.createElement('strong');
        node.textContent = `${state.selected ? 'Chosen: ' : ''}${state.label}`;
        return node;
      };
      el.renderOption = card;
    },
    actions: {
      'default template': (el) => (el.renderOption = undefined),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
