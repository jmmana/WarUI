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
  'SELE-A09-F09',
  'Selected-Value Template (Single Mode)',
  'renderValue draws the trigger; readers still hear the option text.',
  {
    attributes: [['label', 'Person']],
    options: users,
    props: { value: 'ada' },
    actions: {
      'short name': (el) =>
        (el.renderValue = (o: { label: string } | null) =>
          o ? `👤 ${o.label.split(' ')[0]!}` : ''),
      default: (el) => (el.renderValue = undefined),
      clear: (el) => el.setValue(null),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
