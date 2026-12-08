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
  'SELE-A09-F04',
  'Avatars with Initials Fallback',
  'Avatars load lazily; missing or broken pictures show initials.',
  {
    attributes: [['label', 'Person']],
    options: users,
    props: { optionAvatar: 'photo' },
    actions: {
      circle: (el) => (el.avatarShape = 'circle'),
      rounded: (el) => (el.avatarShape = 'rounded'),
      square: (el) => (el.avatarShape = 'square'),
      'no fallback': (el) => (el.avatarFallback = 'none'),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
